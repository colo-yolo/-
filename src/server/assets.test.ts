import { access, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { saveUploadedAsset } from "./assets";

let tempDir: string;

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), "holo-assets-"));
});

afterEach(async () => {
  await rm(tempDir, { recursive: true, force: true });
});

describe("saveUploadedAsset", () => {
  it("writes an allowed image upload under the user's asset directory", async () => {
    const file = new File([new Uint8Array([137, 80, 78, 71])], "scene.png", {
      type: "image/png"
    });

    const asset = await saveUploadedAsset("user-1", file, { dataDir: tempDir });

    expect(asset.kind).toBe("uploaded-image");
    expect(asset.mimeType).toBe("image/png");
    expect(asset.publicUrl).toMatch(/^\/api\/assets\/user-1\/[a-f0-9-]+\.png$/);
    expect(relative(join(tempDir, "assets", "user-1"), asset.absolutePath)).not.toMatch(/^\.\./);
    await expect(access(asset.absolutePath)).resolves.toBeUndefined();
  });

  it("rejects unsupported mime types before writing a file", async () => {
    const file = new File(["not an image"], "notes.txt", {
      type: "text/plain"
    });

    await expect(saveUploadedAsset("user-1", file, { dataDir: tempDir })).rejects.toThrow(
      "Unsupported upload type"
    );
  });

  it("rejects uploads larger than the configured byte limit", async () => {
    const file = new File([new Uint8Array([1, 2, 3, 4, 5])], "large.png", {
      type: "image/png"
    });

    await expect(
      saveUploadedAsset("user-1", file, { dataDir: tempDir, maxBytes: 4 })
    ).rejects.toThrow("Upload is too large");
  });

  it("does not use path-like filenames as storage paths", async () => {
    const file = new File([new Uint8Array([1, 2, 3])], "../escape.png", {
      type: "image/png"
    });

    const asset = await saveUploadedAsset("user-1", file, { dataDir: tempDir });

    expect(asset.originalFileName).toBe("escape.png");
    expect(asset.fileName).not.toContain("escape");
    expect(relative(join(tempDir, "assets", "user-1"), asset.absolutePath)).not.toMatch(/^\.\./);
    await expect(access(asset.absolutePath)).resolves.toBeUndefined();
  });
});
