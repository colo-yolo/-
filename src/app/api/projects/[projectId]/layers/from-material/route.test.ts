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
  tempDir = await mkdtemp(join(tmpdir(), "holo-layer-route-"));
  process.env.HOLO_DATA_DIR = tempDir;
  vi.resetModules();
});

afterEach(async () => {
  process.env.HOLO_DATA_DIR = originalDataDir;
  mockedGetCurrentUser.mockReset();
  await rm(tempDir, { recursive: true, force: true });
});

describe("POST /api/projects/[projectId]/layers/from-material", () => {
  it("adds an owned generated material as a project layer", async () => {
    mockedGetCurrentUser.mockResolvedValue({
      id: "user-1",
      email: "pilot@example.com",
      displayName: "pilot",
      createdAt: "2026-06-07T00:00:00.000Z"
    });
    const { projectStore } = await import("@/server/project-store");
    const { materialStore } = await import("@/server/material-store");
    const project = await projectStore.createProject("user-1", {
      name: "云端项目",
      description: "测试"
    });
    const material = await materialStore.createGeneratedMaterial("user-1", {
      projectId: project.id,
      kind: "generated-video",
      title: "蓝色粒子氛围",
      description: "动态背景",
      url: "stub://atmosphere/particle",
      thumbnailUrl: "stub://atmosphere/particle/thumbnail",
      durationMs: 8000,
      metadataJson: {
        previewRenderer: "css-atmosphere"
      }
    });
    const { POST } = await import("./route");

    const response = await POST(
      new Request("http://test.local/layers/from-material", {
        method: "POST",
        body: JSON.stringify({ materialId: material.id })
      }),
      { params: Promise.resolve({ projectId: project.id }) }
    );
    const payload = (await response.json()) as {
      ok: boolean;
      data: { layer: { sourceMaterialId?: string } };
    };

    expect(response.status).toBe(201);
    expect(payload.ok).toBe(true);
    expect(payload.data.layer.sourceMaterialId).toBe(material.id);
  });
});
