import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MaterialStore } from "./material-store";

let tempDir: string;
let store: MaterialStore;

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), "holo-materials-"));
  store = MaterialStore.createForDirectory(tempDir);
});

afterEach(async () => {
  await rm(tempDir, { recursive: true, force: true });
});

describe("MaterialStore", () => {
  it("creates a user-owned generated video material from a provider descriptor", async () => {
    const material = await store.createGeneratedMaterial("user-1", {
      projectId: "project-1",
      kind: "generated-video",
      title: "蓝色粒子氛围",
      description: "粒子和灯带动态背景",
      url: "stub://atmosphere/particle",
      thumbnailUrl: "stub://atmosphere/particle/thumbnail",
      durationMs: 8000,
      width: 1920,
      height: 1080,
      originJobId: "job-1",
      sourcePrompt: "蓝色粒子光场和柔和机库灯带",
      tags: ["particle-field", "hangar-lights"],
      metadataJson: {
        previewRenderer: "css-atmosphere"
      }
    });

    expect(material.userId).toBe("user-1");
    expect(material.source).toBe("user-generated");
    expect(material.kind).toBe("generated-video");
    expect(material.originJobId).toBe("job-1");
    expect(material.sourcePrompt).toBe("蓝色粒子光场和柔和机库灯带");
    expect(material.tags).toEqual(["particle-field", "hangar-lights"]);
  });

  it("lists only generated materials for the requested user", async () => {
    await store.createGeneratedMaterial("user-1", {
      kind: "generated-video",
      title: "A",
      description: "first",
      url: "stub://a",
      thumbnailUrl: "stub://a/thumb",
      metadataJson: {}
    });
    await store.createGeneratedMaterial("user-2", {
      kind: "generated-video",
      title: "B",
      description: "second",
      url: "stub://b",
      thumbnailUrl: "stub://b/thumb",
      metadataJson: {}
    });

    const materials = await store.listUserMaterials("user-1");

    expect(materials).toHaveLength(1);
    expect(materials[0]?.title).toBe("A");
  });

  it("creates a user-uploaded video material with tags", async () => {
    const material = await store.createUploadedMaterial("user-1", {
      projectId: "project-1",
      kind: "uploaded-video",
      title: "参考灯带视频",
      description: "用户导入的展示柜参考素材",
      url: "https://cdn.example.test/hangar.mp4",
      thumbnailUrl: "https://cdn.example.test/hangar.jpg",
      durationMs: 6000,
      tags: ["reference", "hangar-lights"],
      metadataJson: {
        previewRenderer: "video-url"
      }
    });

    expect(material.source).toBe("user-uploaded");
    expect(material.kind).toBe("uploaded-video");
    expect(material.tags).toEqual(["reference", "hangar-lights"]);
  });
});
