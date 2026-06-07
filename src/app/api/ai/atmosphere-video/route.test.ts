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

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), "holo-ai-route-"));
  process.env.HOLO_DATA_DIR = tempDir;
  vi.resetModules();
});

afterEach(async () => {
  process.env.HOLO_DATA_DIR = originalDataDir;
  mockedGetCurrentUser.mockReset();
  await rm(tempDir, { recursive: true, force: true });
});

describe("POST /api/ai/atmosphere-video", () => {
  it("rejects unauthenticated users", async () => {
    mockedGetCurrentUser.mockResolvedValue(undefined);
    const { POST } = await import("./route");

    const response = await POST(
      new Request("http://test.local/api/ai/atmosphere-video", {
        method: "POST",
        body: JSON.stringify({ prompt: "蓝色粒子" })
      })
    );

    expect(response.status).toBe(401);
  });

  it("creates a stub atmosphere job and material for the logged-in user", async () => {
    mockedGetCurrentUser.mockResolvedValue({
      id: "user-1",
      email: "pilot@example.com",
      displayName: "pilot",
      createdAt: "2026-06-07T00:00:00.000Z"
    });
    const { POST } = await import("./route");

    const response = await POST(
      new Request("http://test.local/api/ai/atmosphere-video", {
        method: "POST",
        body: JSON.stringify({
          prompt: "蓝色粒子光场",
          projectId: "project-1",
          templateId: "particle-field"
        })
      })
    );
    const payload = (await response.json()) as {
      ok: boolean;
      data: { job: { status: string; outputAssetId?: string } };
    };

    expect(response.status).toBe(201);
    expect(payload.ok).toBe(true);
    expect(payload.data.job.status).toBe("completed");
    expect(payload.data.job.outputAssetId).toBeTruthy();
  });
});
