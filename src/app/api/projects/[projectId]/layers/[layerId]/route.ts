import { compositionStore, type UpdateProjectLayerInput } from "@/server/composition-store";
import { getCurrentUser, jsonError, jsonOk } from "@/server/http";
import { projectStore } from "@/server/project-store";

interface ProjectLayerRouteProps {
  params: Promise<{
    projectId: string;
    layerId: string;
  }>;
}

function readPatch(body: Record<string, unknown>): UpdateProjectLayerInput | undefined {
  const patch: UpdateProjectLayerInput = {};

  for (const field of ["startMs", "endMs", "zIndex"] as const) {
    if (body[field] === undefined) {
      continue;
    }

    if (typeof body[field] !== "number" || !Number.isFinite(body[field])) {
      return undefined;
    }

    patch[field] = body[field];
  }

  if (body.visible !== undefined) {
    if (typeof body.visible !== "boolean") {
      return undefined;
    }

    patch.visible = body.visible;
  }

  return patch;
}

export async function PATCH(request: Request, { params }: ProjectLayerRouteProps) {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { projectId, layerId } = await params;
  const project = await projectStore.getProject(user.id, projectId);

  if (!project) {
    return jsonError("Project not found", 404);
  }

  const body = (await request.json()) as Record<string, unknown>;
  const patch = readPatch(body);

  if (!patch) {
    return jsonError("Invalid layer patch", 400);
  }

  try {
    const layer = await compositionStore.updateProjectLayer(user.id, project.id, layerId, patch);
    return jsonOk({ layer });
  } catch (error) {
    if (error instanceof Error && error.message === "Layer not found") {
      return jsonError("Layer not found", 404);
    }

    throw error;
  }
}
