import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, resolve } from "node:path";
import type { MaterialAssetKind } from "@/lib/types";

const DEFAULT_MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

const UPLOAD_TYPES: Record<
  string,
  {
    extension: string;
    kind: Extract<MaterialAssetKind, "uploaded-image" | "uploaded-video">;
    previewRenderer: "image-url" | "video-url";
  }
> = {
  "image/jpeg": {
    extension: ".jpg",
    kind: "uploaded-image",
    previewRenderer: "image-url"
  },
  "image/png": {
    extension: ".png",
    kind: "uploaded-image",
    previewRenderer: "image-url"
  },
  "image/webp": {
    extension: ".webp",
    kind: "uploaded-image",
    previewRenderer: "image-url"
  },
  "video/mp4": {
    extension: ".mp4",
    kind: "uploaded-video",
    previewRenderer: "video-url"
  },
  "video/webm": {
    extension: ".webm",
    kind: "uploaded-video",
    previewRenderer: "video-url"
  }
};

const MIME_TYPES_BY_EXTENSION: Record<string, string> = Object.fromEntries(
  Object.entries(UPLOAD_TYPES).map(([mimeType, config]) => [config.extension, mimeType])
);

export class AssetUploadError extends Error {
  constructor(
    message: string,
    readonly status = 400
  ) {
    super(message);
    this.name = "AssetUploadError";
  }
}

export interface SaveUploadedAssetOptions {
  dataDir?: string;
  maxBytes?: number;
}

export interface SavedUploadedAsset {
  kind: Extract<MaterialAssetKind, "uploaded-image" | "uploaded-video">;
  previewRenderer: "image-url" | "video-url";
  mimeType: string;
  sizeBytes: number;
  fileName: string;
  originalFileName: string;
  absolutePath: string;
  publicUrl: string;
}

export interface ReadUploadedAssetOptions {
  dataDir?: string;
}

export interface ReadUploadedAssetResult {
  bytes: ArrayBuffer;
  mimeType: string;
}

function getDataDir(dataDir?: string): string {
  return dataDir ?? process.env.HOLO_DATA_DIR ?? join(process.cwd(), ".holo-data");
}

function assertSafeUserId(userId: string): void {
  if (!/^[A-Za-z0-9_-]+$/.test(userId)) {
    throw new AssetUploadError("Invalid asset owner");
  }
}

function assertInsideDirectory(parentDirectory: string, targetPath: string): void {
  const relativePath = relative(parentDirectory, targetPath);

  if (relativePath.startsWith("..") || isAbsolute(relativePath)) {
    throw new AssetUploadError("Invalid asset path");
  }
}

function getAssetRoot(dataDir?: string): string {
  return resolve(getDataDir(dataDir), "assets");
}

function sanitizeOriginalFileName(fileName: string, extension: string): string {
  const withoutPath = fileName.replaceAll("\\", "/").split("/").pop() ?? "";
  const sanitized = withoutPath.replace(/[\u0000-\u001f\u007f]/g, "").trim();

  return (sanitized || `upload${extension}`).slice(0, 120);
}

function getMimeTypeForFileName(fileName: string): string | undefined {
  const lowerFileName = fileName.toLowerCase();
  return Object.entries(MIME_TYPES_BY_EXTENSION).find(([extension]) =>
    lowerFileName.endsWith(extension)
  )?.[1];
}

export function isSafeAssetFileName(fileName: string): boolean {
  return /^[A-Za-z0-9][A-Za-z0-9._-]{0,180}$/.test(fileName) && !fileName.includes("..");
}

export async function saveUploadedAsset(
  userId: string,
  file: File,
  options: SaveUploadedAssetOptions = {}
): Promise<SavedUploadedAsset> {
  assertSafeUserId(userId);

  const uploadType = UPLOAD_TYPES[file.type];

  if (!uploadType) {
    throw new AssetUploadError("Unsupported upload type");
  }

  const maxBytes = options.maxBytes ?? DEFAULT_MAX_UPLOAD_BYTES;

  if (file.size > maxBytes) {
    throw new AssetUploadError("Upload is too large");
  }

  const assetRoot = getAssetRoot(options.dataDir);
  const userAssetDirectory = resolve(assetRoot, userId);
  assertInsideDirectory(assetRoot, userAssetDirectory);

  await mkdir(userAssetDirectory, { recursive: true });

  const fileName = `${randomUUID()}${uploadType.extension}`;
  const absolutePath = resolve(userAssetDirectory, fileName);
  assertInsideDirectory(userAssetDirectory, absolutePath);

  const bytes = Buffer.from(await file.arrayBuffer());

  if (bytes.byteLength > maxBytes) {
    throw new AssetUploadError("Upload is too large");
  }

  await writeFile(absolutePath, bytes, { flag: "wx" });

  return {
    kind: uploadType.kind,
    previewRenderer: uploadType.previewRenderer,
    mimeType: file.type,
    sizeBytes: bytes.byteLength,
    fileName,
    originalFileName: sanitizeOriginalFileName(file.name, uploadType.extension),
    absolutePath,
    publicUrl: `/api/assets/${encodeURIComponent(userId)}/${encodeURIComponent(fileName)}`
  };
}

export async function readUploadedAsset(
  currentUserId: string,
  ownerUserId: string,
  fileName: string,
  options: ReadUploadedAssetOptions = {}
): Promise<ReadUploadedAssetResult> {
  assertSafeUserId(currentUserId);
  assertSafeUserId(ownerUserId);

  if (currentUserId !== ownerUserId) {
    throw new AssetUploadError("Forbidden", 403);
  }

  if (!isSafeAssetFileName(fileName)) {
    throw new AssetUploadError("Invalid asset path");
  }

  const mimeType = getMimeTypeForFileName(fileName);

  if (!mimeType) {
    throw new AssetUploadError("Unsupported asset type");
  }

  const userAssetDirectory = resolve(getAssetRoot(options.dataDir), ownerUserId);
  const absolutePath = resolve(userAssetDirectory, fileName);
  assertInsideDirectory(userAssetDirectory, absolutePath);

  try {
    const bytes = await readFile(absolutePath);

    return {
      bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      mimeType
    };
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      throw new AssetUploadError("Asset not found", 404);
    }

    throw error;
  }
}
