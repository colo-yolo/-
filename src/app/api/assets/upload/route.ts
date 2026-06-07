import { AssetUploadError, saveUploadedAsset } from "@/server/assets";
import { getCurrentUser, jsonError, jsonOk } from "@/server/http";
import { materialStore } from "@/server/material-store";

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return jsonError("Multipart form data is required", 400);
  }

  const file = formData.get("file");

  if (!(file instanceof File)) {
    return jsonError("Upload file is required", 400);
  }

  const projectId = getOptionalFormValue(formData, "projectId");
  const title = getOptionalFormValue(formData, "title") || file.name || "Uploaded material";
  const tags = parseTags(getOptionalFormValue(formData, "tags"));

  try {
    const asset = await saveUploadedAsset(user.id, file);
    const material = await materialStore.createUploadedMaterial(user.id, {
      projectId,
      kind: asset.kind,
      title: title.trim(),
      description: asset.kind === "uploaded-image" ? "User uploaded image material" : "User uploaded video material",
      url: asset.publicUrl,
      thumbnailUrl: asset.publicUrl,
      tags,
      metadataJson: {
        previewRenderer: asset.previewRenderer,
        mimeType: asset.mimeType,
        sizeBytes: asset.sizeBytes,
        fileName: asset.fileName,
        originalFileName: asset.originalFileName
      }
    });

    return jsonOk(
      {
        material,
        asset: {
          fileName: asset.fileName,
          publicUrl: asset.publicUrl,
          sizeBytes: asset.sizeBytes,
          mimeType: asset.mimeType,
          originalFileName: asset.originalFileName
        }
      },
      201
    );
  } catch (error) {
    if (error instanceof AssetUploadError) {
      return jsonError(error.message, error.status);
    }

    throw error;
  }
}

function getOptionalFormValue(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);

  return typeof value === "string" ? value.trim() : undefined;
}

function parseTags(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 12);
}
