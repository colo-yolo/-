import { access, mkdtemp, rm } from "node:fs/promises";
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

function createUploadRequest(fields?: {
  projectId?: string;
  title?: string;
  tags?: string;
  file?: File;
}) {
  const form = new FormData();
  form.set("projectId", fields?.projectId ?? "project-1");
  form.set("title", fields?.title ?? "Local atmosphere plate");
  form.set("tags", fields?.tags ?? "reference, user-upload");
  form.set(
    "file",
    fields?.file ??
      new File([new Uint8Array([137, 80, 78, 71])], "atmosphere.png", {
        type: "image/png"
      })
  );

  return new Request("http://test.local/api/assets/upload", {
    method: "POST",
    body: form
  });
}

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), "holo-asset-route-"));
  process.env.HOLO_DATA_DIR = tempDir;
  vi.resetModules();
});

afterEach(async () => {
  process.env.HOLO_DATA_DIR = originalDataDir;
  mockedGetCurrentUser.mockReset();
  await rm(tempDir, { recursive: true, force: true });
});

describe("POST /api/assets/upload", () => {
  it("rejects anonymous upload attempts", async () => {
    mockedGetCurrentUser.mockResolvedValue(undefined);
    const { POST } = await import("./route");

    const response = await POST(createUploadRequest());
    const payload = (await response.json()) as { ok: boolean; error: string };

    expect(response.status).toBe(401);
    expect(payload).toEqual({ ok: false, error: "Unauthorized" });
  });

  it("rejects unsupported file types", async () => {
    mockedGetCurrentUser.mockResolvedValue({
      id: "user-1",
      email: "pilot@example.com",
      displayName: "pilot",
      createdAt: "2026-06-07T00:00:00.000Z"
    });
    const { POST } = await import("./route");

    const response = await POST(
      createUploadRequest({
        file: new File(["plain text"], "notes.txt", {
          type: "text/plain"
        })
      })
    );
    const payload = (await response.json()) as { ok: boolean; error: string };

    expect(response.status).toBe(400);
    expect(payload.ok).toBe(false);
    expect(payload.error).toBe("Unsupported upload type");
  });

  it("saves an image file and creates a user-uploaded material", async () => {
    mockedGetCurrentUser.mockResolvedValue({
      id: "user-1",
      email: "pilot@example.com",
      displayName: "pilot",
      createdAt: "2026-06-07T00:00:00.000Z"
    });
    const { POST } = await import("./route");

    const response = await POST(createUploadRequest());
    const payload = (await response.json()) as {
      ok: boolean;
      data: {
        material: {
          id: string;
          kind: string;
          source: string;
          title: string;
          url: string;
          thumbnailUrl: string;
          tags: string[];
          metadataJson: Record<string, string | number | boolean | undefined>;
        };
        asset: {
          fileName: string;
          publicUrl: string;
          sizeBytes: number;
        };
      };
    };

    expect(response.status).toBe(201);
    expect(payload.ok).toBe(true);
    expect(payload.data.material).toMatchObject({
      kind: "uploaded-image",
      source: "user-uploaded",
      title: "Local atmosphere plate",
      tags: ["reference", "user-upload"]
    });
    expect(payload.data.material.url).toBe(payload.data.asset.publicUrl);
    expect(payload.data.material.thumbnailUrl).toBe(payload.data.asset.publicUrl);
    expect(payload.data.material.metadataJson).toMatchObject({
      previewRenderer: "image-url",
      mimeType: "image/png",
      sizeBytes: 4,
      originalFileName: "atmosphere.png"
    });
    await expect(access(join(tempDir, "assets", "user-1", payload.data.asset.fileName))).resolves.toBeUndefined();

    const { materialStore } = await import("@/server/material-store");
    const storedMaterials = await materialStore.listUserMaterials("user-1");
    expect(storedMaterials).toHaveLength(1);
    expect(storedMaterials[0]?.id).toBe(payload.data.material.id);
  });
});
