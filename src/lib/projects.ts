import { demoLayers, demoProjects } from "@/data/demo-projects";
import type { CompositionLayer, Project } from "./types";

export async function listDemoProjects(): Promise<Project[]> {
  return [...demoProjects].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function listProjects(): Promise<Project[]> {
  return listDemoProjects();
}

export async function getProject(projectId: string): Promise<Project | undefined> {
  const demoProject = demoProjects.find((project) => project.id === projectId);

  if (demoProject) {
    return demoProject;
  }

  try {
    const { getCurrentUser } = await import("@/server/http");
    const { projectStore } = await import("@/server/project-store");
    const user = await getCurrentUser();

    if (!user) {
      return undefined;
    }

    return projectStore.getProject(user.id, projectId);
  } catch {
    return undefined;
  }
}

export async function listCurrentUserProjects(): Promise<Project[]> {
  try {
    const { getCurrentUser } = await import("@/server/http");
    const { projectStore } = await import("@/server/project-store");
    const user = await getCurrentUser();

    if (!user) {
      return [];
    }

    return projectStore.listProjects(user.id);
  } catch {
    return [];
  }
}

export async function getProjectLayers(projectId: string): Promise<CompositionLayer[]> {
  const project = await getProject(projectId);

  if (!project) {
    return [];
  }

  const baseLayers = demoLayers
    .filter((layer) => project.layerIds.includes(layer.id))
    .sort((a, b) => a.zIndex - b.zIndex);

  try {
    const { getCurrentUser } = await import("@/server/http");
    const { compositionStore } = await import("@/server/composition-store");
    const user = await getCurrentUser();

    if (!user || project.userId !== user.id) {
      return baseLayers;
    }

    const materialLayers = await compositionStore.listProjectLayers(user.id, project.id);
    return [...materialLayers, ...baseLayers].sort((a, b) => a.zIndex - b.zIndex);
  } catch {
    return baseLayers;
  }
}
