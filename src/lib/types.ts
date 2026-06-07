export type MirrorMode = "none" | "horizontal" | "vertical" | "both";

export type TemplateType = "background" | "interactive";

export type AnchorName =
  | "modelCenter"
  | "groundAnchor"
  | "headAnchor"
  | "weaponAnchor";

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface HologramProfile {
  aspectRatio: "16:9";
  resolutionWidth: number;
  resolutionHeight: number;
  fps: 24 | 30 | 60;
  acrylicAngleDeg: number;
  mirrorMode: MirrorMode;
  blackThreshold: number;
  brightnessFactor: number;
  contrastFactor: number;
  safeArea: Rect;
}

export interface Calibration {
  modelBounds: Rect;
  modelCenter?: Point;
  groundAnchor?: Point;
  headAnchor?: Point;
  weaponAnchor?: Point;
  safeArea?: Rect;
}

export interface TemplatePreset {
  id: string;
  name: string;
  type: TemplateType;
  category: string;
  description: string;
  requiredAnchors: AnchorName[];
  defaultParams: Record<string, string | number | boolean>;
  keywords: string[];
}

export interface StoryboardShot {
  startMs: number;
  endMs: number;
  title: string;
  description: string;
  templateIds: string[];
}

export interface AiDraft {
  summary: string;
  storyboard: StoryboardShot[];
  recommendedTemplateIds: string[];
  generatedParams: Record<string, Record<string, string | number | boolean>>;
}

export type MaterialAssetKind =
  | "preset-template"
  | "generated-video"
  | "generated-image"
  | "uploaded-image"
  | "uploaded-video";

export type MaterialAssetSource = "operator-preset" | "user-generated" | "user-uploaded";

export type AiGenerationJobKind =
  | "image-to-image"
  | "image-to-video"
  | "atmosphere-video"
  | "segmentation";

export type AiGenerationJobStatus = "queued" | "running" | "completed" | "failed";

export type AiGenerationProvider =
  | "stub"
  | "jimeng-i2i"
  | "seedance-video"
  | "volcano-segmentation"
  | "w4-gateway";

export type AiProviderMode = "stub" | "live";

export type AiProviderCapability =
  | "llm"
  | "image-to-image"
  | "image-to-video"
  | "atmosphere-video"
  | "segmentation";

export interface AiGenerationOutputCandidate {
  materialId?: string;
  kind: MaterialAssetKind;
  source: MaterialAssetSource;
  title: string;
  url: string;
  thumbnailUrl: string;
  durationMs?: number;
  tags: string[];
}

export interface MaterialAsset {
  id: string;
  userId?: string;
  projectId?: string;
  kind: MaterialAssetKind;
  title: string;
  description: string;
  source: MaterialAssetSource;
  url: string;
  thumbnailUrl: string;
  durationMs?: number;
  width?: number;
  height?: number;
  originJobId?: string;
  sourcePrompt?: string;
  tags: string[];
  metadataJson: Record<string, string | number | boolean | undefined>;
  createdAt: string;
}

export interface AiGenerationJob {
  id: string;
  userId: string;
  projectId?: string;
  kind: AiGenerationJobKind;
  provider: AiGenerationProvider;
  status: AiGenerationJobStatus;
  prompt: string;
  inputAssetId?: string;
  outputAssetId?: string;
  outputCandidates?: AiGenerationOutputCandidate[];
  externalJobId?: string;
  providerStatus?: string;
  providerMode?: AiProviderMode;
  idempotencyKey?: string;
  lastPolledAt?: string;
  retryCount?: number;
  progress: number;
  errorMessage?: string;
  inputSnapshotJson?: Record<string, string | number | boolean | undefined>;
  paramsJson: Record<string, string | number | boolean | undefined>;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  userId?: string;
  name: string;
  description: string;
  thumbnailGradient: string;
  updatedAt: string;
  hologramProfile: HologramProfile;
  calibration: Calibration;
  layerIds: string[];
}

export interface CompositionLayer {
  id: string;
  name: string;
  templateId: string;
  type: TemplateType;
  startMs: number;
  endMs: number;
  zIndex: number;
  visible: boolean;
  params: Record<string, string | number | boolean>;
  anchorBinding?: Partial<Record<AnchorName, AnchorName>>;
  sourceMaterialId?: string;
  materialUrl?: string;
  previewRenderer?: string;
}
