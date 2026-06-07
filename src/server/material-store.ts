import { randomUUID } from "node:crypto";
import { join } from "node:path";
import type { MaterialAsset, MaterialAssetKind } from "@/lib/types";
import { JsonFileStore } from "./storage";

interface CreateGeneratedMaterialInput {
  projectId?: string;
  kind: Extract<MaterialAssetKind, "generated-video" | "generated-image">;
  title: string;
  description: string;
  url: string;
  thumbnailUrl: string;
  durationMs?: number;
  width?: number;
  height?: number;
  originJobId?: string;
  sourcePrompt?: string;
  tags?: string[];
  metadataJson: Record<string, string | number | boolean | undefined>;
}

interface CreateUploadedMaterialInput {
  projectId?: string;
  kind: Extract<MaterialAssetKind, "uploaded-image" | "uploaded-video">;
  title: string;
  description: string;
  url: string;
  thumbnailUrl: string;
  durationMs?: number;
  width?: number;
  height?: number;
  tags?: string[];
  metadataJson: Record<string, string | number | boolean | undefined>;
}

export class MaterialStore {
  constructor(private readonly store: JsonFileStore<MaterialAsset[]>) {}

  static createForDirectory(directory: string): MaterialStore {
    return new MaterialStore(new JsonFileStore<MaterialAsset[]>(join(directory, "materials.json"), []));
  }

  async createGeneratedMaterial(
    userId: string,
    input: CreateGeneratedMaterialInput
  ): Promise<MaterialAsset> {
    const material: MaterialAsset = {
      id: randomUUID(),
      userId,
      projectId: input.projectId,
      kind: input.kind,
      title: input.title,
      description: input.description,
      source: "user-generated",
      url: input.url,
      thumbnailUrl: input.thumbnailUrl,
      durationMs: input.durationMs,
      width: input.width,
      height: input.height,
      originJobId: input.originJobId,
      sourcePrompt: input.sourcePrompt,
      tags: input.tags ?? [],
      metadataJson: input.metadataJson,
      createdAt: new Date().toISOString()
    };

    await this.store.update((materials) => [material, ...materials]);
    return material;
  }

  async createUploadedMaterial(
    userId: string,
    input: CreateUploadedMaterialInput
  ): Promise<MaterialAsset> {
    const material: MaterialAsset = {
      id: randomUUID(),
      userId,
      projectId: input.projectId,
      kind: input.kind,
      title: input.title,
      description: input.description,
      source: "user-uploaded",
      url: input.url,
      thumbnailUrl: input.thumbnailUrl,
      durationMs: input.durationMs,
      width: input.width,
      height: input.height,
      tags: input.tags ?? [],
      metadataJson: input.metadataJson,
      createdAt: new Date().toISOString()
    };

    await this.store.update((materials) => [material, ...materials]);
    return material;
  }

  async listUserMaterials(userId: string): Promise<MaterialAsset[]> {
    const materials = await this.store.read();
    return materials
      .filter((material) => material.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getUserMaterial(userId: string, materialId: string): Promise<MaterialAsset | undefined> {
    const materials = await this.store.read();
    return materials.find((material) => material.userId === userId && material.id === materialId);
  }
}

export const materialStore = MaterialStore.createForDirectory(
  process.env.HOLO_DATA_DIR ?? join(process.cwd(), ".holo-data")
);
