import { getCurrentUser, jsonError, jsonOk } from "@/server/http";
import { projectStore } from "@/server/project-store";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const projects = await projectStore.listProjects(user.id);

  return jsonOk({ projects });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const body = (await request.json()) as { name?: string; description?: string };
  const project = await projectStore.createProject(user.id, {
    name: body.name ?? "",
    description: body.description ?? ""
  });

  return jsonOk({ project }, 201);
}
