import { getCurrentUser, jsonError, jsonOk } from "@/server/http";
import { projectStore } from "@/server/project-store";

interface ProjectRouteProps {
  params: Promise<{
    projectId: string;
  }>;
}

export async function GET(_request: Request, { params }: ProjectRouteProps) {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { projectId } = await params;
  const project = await projectStore.getProject(user.id, projectId);

  if (!project) {
    return jsonError("Project not found", 404);
  }

  return jsonOk({ project });
}

export async function DELETE(_request: Request, { params }: ProjectRouteProps) {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { projectId } = await params;
  const deleted = await projectStore.deleteProject(user.id, projectId);

  if (!deleted) {
    return jsonError("Project not found", 404);
  }

  return jsonOk({ deleted: true });
}
