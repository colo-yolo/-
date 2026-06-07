export type AiProviderId =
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

export type AiJobStatus = "queued" | "running" | "completed" | "failed";

export type GeneratedAssetKind = "generated-video" | "generated-image";

export interface AtmosphereVideoRequest {
  userId: string;
  projectId?: string;
  prompt: string;
  durationMs: number;
  templateId?: string;
}

export interface GeneratedAssetDescriptor {
  kind: GeneratedAssetKind;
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

export interface AtmosphereVideoResult {
  provider: AiProviderId;
  providerJobId?: string;
  status: AiJobStatus;
  progress: number;
  asset: GeneratedAssetDescriptor;
  errorMessage?: string;
}

export interface AtmosphereVideoJobUpdate {
  provider: AiProviderId;
  providerJobId: string;
  providerStatus?: string;
  status: AiJobStatus;
  progress: number;
  asset?: GeneratedAssetDescriptor;
  errorMessage?: string;
}

export interface AtmosphereVideoProvider {
  id: AiProviderId;
  mode: AiProviderMode;
  displayName: string;
  capabilities: AiProviderCapability[];
  createAtmosphereVideo(input: AtmosphereVideoRequest): Promise<AtmosphereVideoResult>;
  pollAtmosphereVideo?(providerJobId: string): Promise<AtmosphereVideoJobUpdate>;
  cancelAtmosphereVideo?(providerJobId: string): Promise<AtmosphereVideoJobUpdate>;
}

export interface AiProviderEnv {
  AI_PROVIDER_MODE?: string;
  SEEDANCE_BASE_URL?: string;
  SEEDANCE_API_KEY?: string;
  W4_AI_BASE_URL?: string;
  W4_AI_API_KEY?: string;
  W4_AI_MODEL?: string;
}

export interface TextGenerationRequest {
  systemPrompt: string;
  userPrompt: string;
  jsonMode?: boolean;
}

export interface TextGenerationResult {
  provider: AiProviderId;
  providerJobId?: string;
  text: string;
  rawJson?: unknown;
}

export interface TextGenerationProvider {
  id: AiProviderId;
  mode: AiProviderMode;
  displayName: string;
  capabilities: AiProviderCapability[];
  generateText(input: TextGenerationRequest): Promise<TextGenerationResult>;
}
