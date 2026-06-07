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
  tempDir = await mkdtemp(join(tmpdir(), "holo-layer-patch-route-"));
  process.env.HOLO_DATA_DIR = tempDir;
  vi.resetModules();
});

afterEach(async () => {
  process.env.HOLO_DATA_DIR = originalDataDir;
  mockedGetCurrentUser.mockReset();
  await rm(tempDir, { recursive: true, force: true });
});

describe("PATCH /api/projects/[projectId]/layers/[layerId]", () => {
  it("persists layer timing, visibility, and z-index for an owned project", async () => {
    mockedGetCurrentUser.mockResolvedValue({
      id: "user-1",
      email: "pilot@example.com",
      displayName: "pilot",
      createdAt: "2026-06-07T00:00:00.000Z"
    });
    const { projectStore } = await import("@/server/project-store");
    const { materialStore } = await import("@/server/material-store");
    const { compositionStore } = await import("@/server/composition-store");
    const project = await projectStore.createProject("user-1", {
      name: "Cloud project",
      description: "Timeline persistence"
    });
    const material = await materialStore.createGeneratedMaterial("user-1", {
      projectId: project.id,
      kind: "generated-video",
      title: "Particle field",
      description: "Atmosphere",
      url: "stub://atmosphere/particle",
      thumbnailUrl: "stub://atmosphere/particle/thumb",
      durationMs: 8000,
      metadataJson: { previewRenderer: "pixi-atmosphere" }
    });
    const layer = await compositionStore.addMaterialBackgroundLayer("user-1", project.id, material);
    const { PATCH } = await import("./route");

    const response = await PATCH(
      new Request("http://test.local/layers/layer-1", {
        method: "PATCH",
        body: JSON.stringify({
          startMs: 1500,
          endMs: 6400,
          visible: false,
          zIndex: -6
        })
      }),
      { params: Promise.resolve({ projectId: project.id, layerId: layer.id }) }
    );
    const payload = (await response.json()) as {
      ok: boolean;
      data: { layer: { startMs: number; endMs: number; visible: boolean; zIndex: number } };
    };

    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(payload.data.layer).toMatchObject({
      startMs: 1500,
      endMs: 6400,
      visible: false,
      zIndex: -6
    });
  });
});
