import { compositionStore } from "@/server/composition-store";
import { getCurrentUser, jsonError, jsonOk } from "@/server/http";
import { materialStore } from "@/server/material-store";
import { projectStore } from "@/server/project-store";

interface LayerFromMaterialRouteProps {
  params: Promise<{
    projectId: string;
  }>;
}

interface LayerFromMaterialRequestBody {
  materialId?: string;
}

export async function POST(request: Request, { params }: LayerFromMaterialRouteProps) {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { projectId } = await params;
  const project = await projectStore.getProject(user.id, projectId);

  if (!project) {
    return jsonError("Project not found", 404);
  }

  const body = (await request.json()) as LayerFromMaterialRequestBody;

  if (!body.materialId) {
    return jsonError("Material id is required", 400);
  }

  const material = await materialStore.getUserMaterial(user.id, body.materialId);

  if (!material) {
    return jsonError("Material not found", 404);
  }

  const layer = await compositionStore.addMaterialBackgroundLayer(user.id, project.id, material);

  return jsonOk({ layer }, 201);
}
