import { randomUUID } from "node:crypto";
import { join } from "node:path";
import type { CompositionLayer, MaterialAsset } from "@/lib/types";
import { updateLayerTiming } from "@/lib/timeline";
import { JsonFileStore } from "./storage";

interface StoredProjectLayers {
  userId: string;
  projectId: string;
  layers: CompositionLayer[];
}

export interface UpdateProjectLayerInput {
  startMs?: number;
  endMs?: number;
  visible?: boolean;
  zIndex?: number;
}

function getStringMetadata(
  material: MaterialAsset,
  key: string,
  fallback: string
): string {
  const value = material.metadataJson[key];
  return typeof value === "string" ? value : fallback;
}

export class CompositionStore {
  constructor(private readonly store: JsonFileStore<StoredProjectLayers[]>) {}

  static createForDirectory(directory: string): CompositionStore {
    return new CompositionStore(
      new JsonFileStore<StoredProjectLayers[]>(join(directory, "composition-layers.json"), [])
    );
  }

  async addMaterialBackgroundLayer(
    userId: string,
    projectId: string,
    material: MaterialAsset
  ): Promise<CompositionLayer> {
    const layer: CompositionLayer = {
      id: randomUUID(),
      name: material.title,
      templateId: "material-video",
      type: "background",
      startMs: 0,
      endMs: material.durationMs ?? 8000,
      zIndex: -10,
      visible: true,
      params: {
        materialId: material.id,
        style: getStringMetadata(material, "style", "aurora-fog")
      },
      sourceMaterialId: material.id,
      materialUrl: material.url,
      previewRenderer: getStringMetadata(material, "previewRenderer", "video-url")
    };

    await this.store.update((records) => {
      const existing = records.find(
        (record) => record.userId === userId && record.projectId === projectId
      );

      if (!existing) {
        return [...records, { userId, projectId, layers: [layer] }];
      }

      return records.map((record) =>
        record.userId === userId && record.projectId === projectId
          ? { ...record, layers: [layer, ...record.layers] }
          : record
      );
    });

    return layer;
  }

  async listProjectLayers(userId: string, projectId: string): Promise<CompositionLayer[]> {
    const records = await this.store.read();
    const record = records.find(
      (candidate) => candidate.userId === userId && candidate.projectId === projectId
    );

    return [...(record?.layers ?? [])].sort((a, b) => a.zIndex - b.zIndex);
  }

  async updateProjectLayer(
    userId: string,
    projectId: string,
    layerId: string,
    patch: UpdateProjectLayerInput
  ): Promise<CompositionLayer> {
    let updatedLayer: CompositionLayer | undefined;

    await this.store.update((records) =>
      records.map((record) => {
        if (record.userId !== userId || record.projectId !== projectId) {
          return record;
        }

        const timedLayers =
          typeof patch.startMs === "number" || typeof patch.endMs === "number"
            ? updateLayerTiming(record.layers, layerId, {
                startMs: patch.startMs,
                endMs: patch.endMs
              })
            : record.layers;

        const layers = timedLayers.map((layer) => {
          if (layer.id !== layerId) {
            return layer;
          }

          updatedLayer = {
            ...layer,
            visible: typeof patch.visible === "boolean" ? patch.visible : layer.visible,
            zIndex: typeof patch.zIndex === "number" ? patch.zIndex : layer.zIndex
          };
          return updatedLayer;
        });

        return {
          ...record,
          layers
        };
      })
    );

    if (!updatedLayer) {
      throw new Error("Layer not found");
    }

    return updatedLayer;
  }
}

export const compositionStore = CompositionStore.createForDirectory(
  process.env.HOLO_DATA_DIR ?? join(process.cwd(), ".holo-data")
);
