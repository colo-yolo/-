import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { normalizeCalibration } from "@/lib/calibration";
import { createDefaultHologramProfile } from "@/lib/hologram";
import type { Project } from "@/lib/types";
import { JsonFileStore } from "./storage";

interface CreateProjectInput {
  name: string;
  description: string;
}

export class ProjectStore {
  constructor(private readonly store: JsonFileStore<Project[]>) {}

  static createForDirectory(directory: string): ProjectStore {
    return new ProjectStore(new JsonFileStore<Project[]>(join(directory, "projects.json"), []));
  }

  async createProject(userId: string, input: CreateProjectInput): Promise<Project> {
    const now = new Date().toISOString();
    const project: Project = {
      id: randomUUID(),
      userId,
      name: input.name.trim() || "未命名全息项目",
      description: input.description.trim() || "横屏 16:9 全息展示柜视频项目。",
      thumbnailGradient: "linear-gradient(135deg, #f8fbff 0%, #dbeafe 42%, #ffcc26 100%)",
      updatedAt: now,
      hologramProfile: createDefaultHologramProfile(),
      calibration: normalizeCalibration({
        modelBounds: { x: 0.37, y: 0.17, width: 0.27, height: 0.69 },
        weaponAnchor: { x: 0.69, y: 0.43 }
      }),
      layerIds: ["layer-hangar", "layer-hud", "layer-scan", "layer-beam"]
    };

    await this.store.update((projects) => [project, ...projects]);

    return project;
  }

  async listProjects(userId: string): Promise<Project[]> {
    const projects = await this.store.read();
    return projects
      .filter((project) => project.userId === userId)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  async getProject(userId: string, projectId: string): Promise<Project | undefined> {
    const projects = await this.store.read();
    return projects.find((project) => project.userId === userId && project.id === projectId);
  }

  async deleteProject(userId: string, projectId: string): Promise<boolean> {
    let deleted = false;
    await this.store.update((projects) => {
      const next = projects.filter((project) => {
        const shouldDelete = project.userId === userId && project.id === projectId;
        deleted = deleted || shouldDelete;
        return !shouldDelete;
      });

      return next;
    });

    return deleted;
  }
}

export const projectStore = ProjectStore.createForDirectory(
  process.env.HOLO_DATA_DIR ?? join(process.cwd(), ".holo-data")
);
