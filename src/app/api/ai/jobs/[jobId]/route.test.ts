import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "@/server/http";

vi.mock("@/server/http", async () => {
  const actual = await vi.importActual<typeof import("@/server/http")>("@/server/http");
  return {
    ...actual,
    getCurrentUser: vi.fn()
  };
});

const mockedGetCurrentUser = vi.mocked(getCurrentUser);

let tempDir: string;
const originalDataDir = process.env.HOLO_DATA_DIR;
const originalProviderMode = process.env.AI_PROVIDER_MODE;
const originalSeedanceBaseUrl = process.env.SEEDANCE_BASE_URL;
const originalSeedanceApiKey = process.env.SEEDANCE_API_KEY;

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), "holo-job-route-"));
  process.env.HOLO_DATA_DIR = tempDir;
  vi.resetModules();
});

afterEach(async () => {
  process.env.HOLO_DATA_DIR = originalDataDir;
  process.env.AI_PROVIDER_MODE = originalProviderMode;
  process.env.SEEDANCE_BASE_URL = originalSeedanceBaseUrl;
  process.env.SEEDANCE_API_KEY = originalSeedanceApiKey;
  mockedGetCurrentUser.mockReset();
  vi.restoreAllMocks();
  await rm(tempDir, { recursive: true, force: true });
});

describe("GET /api/ai/jobs/[jobId]", () => {
  it("returns an owned AI job", async () => {
    mockedGetCurrentUser.mockResolvedValue({
      id: "user-1",
      email: "pilot@example.com",
      displayName: "pilot",
      createdAt: "2026-06-07T00:00:00.000Z"
    });
    const { aiGenerationJobStore } = await import("@/server/ai/jobs");
    const { materialStore } = await import("@/server/material-store");
    const { createStubAtmosphereProvider } = await import("@/server/ai/providers/stub");
    const job = await aiGenerationJobStore.createAtmosphereVideoJob(
      "user-1",
      { prompt: "蓝色粒子", durationMs: 8000 },
      createStubAtmosphereProvider(),
      materialStore
    );
    const { GET } = await import("./route");

    const response = await GET(new Request("http://test.local/api/ai/jobs"), {
      params: Promise.resolve({ jobId: job.id })
    });
    const payload = (await response.json()) as {
      ok: boolean;
      data: { job: { id: string } };
    };

    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(payload.data.job.id).toBe(job.id);
  });

  it("polls a live external job and stores the provider status", async () => {
    mockedGetCurrentUser.mockResolvedValue({
      id: "user-1",
      email: "pilot@example.com",
      displayName: "pilot",
      createdAt: "2026-06-07T00:00:00.000Z"
    });
    process.env.AI_PROVIDER_MODE = "live";
    process.env.SEEDANCE_BASE_URL = "https://seedance.example.test/v1";
    process.env.SEEDANCE_API_KEY = "test-key";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          id: "external-job-3",
          status: "running",
          progress: 64
        }),
        { status: 200 }
      )
    );
    const { aiGenerationJobStore } = await import("@/server/ai/jobs");
    const { materialStore } = await import("@/server/material-store");
    const job = await aiGenerationJobStore.createAtmosphereVideoJob(
      "user-1",
      { prompt: "blue particle hangar", durationMs: 8000 },
      createPendingProvider("external-job-3"),
      materialStore
    );
    const { POST } = await import("./route");

    const response = await POST(
      new Request("http://test.local/api/ai/jobs/external", {
        method: "POST",
        body: JSON.stringify({ action: "poll" })
      }),
      { params: Promise.resolve({ jobId: job.id }) }
    );
    const payload = (await response.json()) as {
      ok: boolean;
      data: { job: { status: string; providerStatus?: string; progress: number; lastPolledAt?: string } };
    };

    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(payload.data.job).toMatchObject({
      status: "running",
      providerStatus: "running",
      progress: 64
    });
    expect(payload.data.job.lastPolledAt).toBeTruthy();
  });

  it("cancels a live external job and stores the cancellation state", async () => {
    mockedGetCurrentUser.mockResolvedValue({
      id: "user-1",
      email: "pilot@example.com",
      displayName: "pilot",
      createdAt: "2026-06-07T00:00:00.000Z"
    });
    process.env.AI_PROVIDER_MODE = "live";
    process.env.SEEDANCE_BASE_URL = "https://seedance.example.test/v1";
    process.env.SEEDANCE_API_KEY = "test-key";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ id: "external-job-4", status: "cancelled" }), { status: 200 })
    );
    const { aiGenerationJobStore } = await import("@/server/ai/jobs");
    const { materialStore } = await import("@/server/material-store");
    const job = await aiGenerationJobStore.createAtmosphereVideoJob(
      "user-1",
      { prompt: "blue particle hangar", durationMs: 8000 },
      createPendingProvider("external-job-4"),
      materialStore
    );
    const { POST } = await import("./route");

    const response = await POST(
      new Request("http://test.local/api/ai/jobs/external", {
        method: "POST",
        body: JSON.stringify({ action: "cancel" })
      }),
      { params: Promise.resolve({ jobId: job.id }) }
    );
    const payload = (await response.json()) as {
      ok: boolean;
      data: { job: { status: string; progress: number; errorMessage?: string } };
    };

    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(payload.data.job).toMatchObject({
      status: "failed",
      progress: 0,
      errorMessage: "Seedance job cancelled"
    });
  });
});

function createPendingProvider(externalJobId: string) {
  return {
    id: "seedance-video" as const,
    mode: "live" as const,
    displayName: "Seedance test provider",
    capabilities: ["atmosphere-video" as const, "image-to-video" as const],
    async createAtmosphereVideo() {
      return {
        provider: "seedance-video" as const,
        providerJobId: externalJobId,
        status: "running" as const,
        progress: 25,
        asset: {
          kind: "generated-video" as const,
          title: "Pending live job",
          description: "pending",
          url: "",
          thumbnailUrl: "",
          durationMs: 8000,
          metadataJson: {
            previewRenderer: "pixi-atmosphere"
          }
        }
      };
    }
  };
}
