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
  tempDir = await mkdtemp(join(tmpdir(), "holo-material-route-"));
  process.env.HOLO_DATA_DIR = tempDir;
  vi.resetModules();
});

afterEach(async () => {
  process.env.HOLO_DATA_DIR = originalDataDir;
  mockedGetCurrentUser.mockReset();
  await rm(tempDir, { recursive: true, force: true });
});

describe("GET /api/materials", () => {
  it("returns user generated materials for the logged-in user", async () => {
    mockedGetCurrentUser.mockResolvedValue({
      id: "user-1",
      email: "pilot@example.com",
      displayName: "pilot",
      createdAt: "2026-06-07T00:00:00.000Z"
    });
    const { materialStore } = await import("@/server/material-store");
    await materialStore.createGeneratedMaterial("user-1", {
      kind: "generated-video",
      title: "蓝色粒子氛围",
      description: "动态背景",
      url: "stub://atmosphere/particle",
      thumbnailUrl: "stub://atmosphere/particle/thumbnail",
      metadataJson: {}
    });
    const { GET } = await import("./route");

    const response = await GET();
    const payload = (await response.json()) as {
      ok: boolean;
      data: { materials: Array<{ title: string }> };
    };

    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(payload.data.materials.map((material) => material.title)).toEqual([
      "蓝色粒子氛围"
    ]);
  });
});

describe("POST /api/materials", () => {
  it("creates a user-uploaded material from a browser import request", async () => {
    mockedGetCurrentUser.mockResolvedValue({
      id: "user-1",
      email: "pilot@example.com",
      displayName: "pilot",
      createdAt: "2026-06-07T00:00:00.000Z"
    });
    const { POST } = await import("./route");

    const response = await POST(
      new Request("http://test.local/api/materials", {
        method: "POST",
        body: JSON.stringify({
          projectId: "project-1",
          kind: "uploaded-video",
          title: "参考灯带视频",
          description: "用户导入的展示柜参考素材",
          url: "https://cdn.example.test/hangar.mp4",
          thumbnailUrl: "https://cdn.example.test/hangar.jpg",
          tags: ["reference", "hangar-lights"]
        })
      })
    );
    const payload = (await response.json()) as {
      ok: boolean;
      data: { material: { kind: string; source: string; tags: string[] } };
    };

    expect(response.status).toBe(201);
    expect(payload.ok).toBe(true);
    expect(payload.data.material).toMatchObject({
      kind: "uploaded-video",
      source: "user-uploaded",
      tags: ["reference", "hangar-lights"]
    });
  });
});
