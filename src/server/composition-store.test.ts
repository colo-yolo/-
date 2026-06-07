import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { MaterialAsset } from "@/lib/types";
import { CompositionStore } from "./composition-store";

let tempDir: string;
let store: CompositionStore;

const material: MaterialAsset = {
  id: "material-1",
  userId: "user-1",
  projectId: "project-1",
  kind: "generated-video",
  title: "蓝色粒子氛围",
  description: "动态背景",
  source: "user-generated",
  url: "stub://atmosphere/particle",
  thumbnailUrl: "stub://atmosphere/particle/thumbnail",
  durationMs: 8000,
  width: 1920,
  height: 1080,
  tags: ["particle-field"],
  metadataJson: {
    previewRenderer: "css-atmosphere",
    style: "particle-field"
  },
  createdAt: "2026-06-07T00:00:00.000Z"
};

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), "holo-composition-"));
  store = CompositionStore.createForDirectory(tempDir);
});

afterEach(async () => {
  await rm(tempDir, { recursive: true, force: true });
});

describe("CompositionStore", () => {
  it("adds a generated video material as a project background layer", async () => {
    const layer = await store.addMaterialBackgroundLayer("user-1", "project-1", material);

    expect(layer.name).toBe("蓝色粒子氛围");
    expect(layer.templateId).toBe("material-video");
    expect(layer.type).toBe("background");
    expect(layer.sourceMaterialId).toBe("material-1");
    expect(layer.materialUrl).toBe("stub://atmosphere/particle");
    expect(layer.previewRenderer).toBe("css-atmosphere");
    expect(layer.endMs).toBe(8000);
  });

  it("lists only layers for the requested user and project", async () => {
    await store.addMaterialBackgroundLayer("user-1", "project-1", material);
    await store.addMaterialBackgroundLayer("user-2", "project-2", {
      ...material,
      id: "material-2",
      userId: "user-2",
      projectId: "project-2"
    });

    const layers = await store.listProjectLayers("user-1", "project-1");

    expect(layers).toHaveLength(1);
    expect(layers[0]?.sourceMaterialId).toBe("material-1");
  });

  it("updates persisted layer timing, visibility, and z-index", async () => {
    const layer = await store.addMaterialBackgroundLayer("user-1", "project-1", material);

    const updated = await store.updateProjectLayer("user-1", "project-1", layer.id, {
      startMs: 1200,
      endMs: 5200,
      visible: false,
      zIndex: -4
    });
    const layers = await store.listProjectLayers("user-1", "project-1");

    expect(updated).toMatchObject({
      id: layer.id,
      startMs: 1200,
      endMs: 5200,
      visible: false,
      zIndex: -4
    });
    expect(layers[0]).toMatchObject({
      id: layer.id,
      startMs: 1200,
      endMs: 5200,
      visible: false,
      zIndex: -4
    });
  });
});
