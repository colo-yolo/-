import { getCurrentUser, jsonError, jsonOk } from "@/server/http";
import { materialStore } from "@/server/material-store";

interface CreateMaterialRequestBody {
  projectId?: string;
  kind?: string;
  title?: string;
  description?: string;
  url?: string;
  thumbnailUrl?: string;
  durationMs?: number;
  tags?: string[];
}

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const materials = await materialStore.listUserMaterials(user.id);

  return jsonOk({ materials });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const body = (await request.json()) as CreateMaterialRequestBody;

  if (!body.title?.trim() || !body.url?.trim()) {
    return jsonError("Material title and URL are required", 400);
  }

  const kind = body.kind === "uploaded-image" ? "uploaded-image" : "uploaded-video";
  const material = await materialStore.createUploadedMaterial(user.id, {
    projectId: body.projectId,
    kind,
    title: body.title.trim(),
    description: body.description?.trim() ?? "",
    url: body.url.trim(),
    thumbnailUrl: body.thumbnailUrl?.trim() ?? body.url.trim(),
    durationMs: body.durationMs,
    tags: Array.isArray(body.tags) ? body.tags.filter((tag) => typeof tag === "string") : [],
    metadataJson: {
      previewRenderer: kind === "uploaded-image" ? "image-url" : "video-url"
    }
  });

  return jsonOk({ material }, 201);
}
