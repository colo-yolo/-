import type {
  AiJobStatus,
  AtmosphereVideoJobUpdate,
  AtmosphereVideoProvider,
  AtmosphereVideoRequest,
  AtmosphereVideoResult,
  GeneratedAssetDescriptor
} from "./types";

interface SeedanceProviderConfig {
  baseUrl: string;
  apiKey: string;
}

interface SeedanceJobResponse {
  id?: string;
  status?: string;
  progress?: number;
  url?: string;
  thumbnail_url?: string;
  duration_ms?: number;
}

function getSeedanceBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/$/, "");
}

function mapSeedanceStatus(status?: string, hasUrl = false): AiJobStatus {
  if (status === "completed" && hasUrl) {
    return "completed";
  }

  if (status === "failed" || status === "cancelled" || status === "canceled") {
    return "failed";
  }

  return "running";
}

function getProgress(data: SeedanceJobResponse): number {
  if (typeof data.progress === "number") {
    return Math.max(0, Math.min(100, Math.round(data.progress)));
  }

  return data.status === "completed" ? 100 : 20;
}

function createPolledAsset(data: SeedanceJobResponse): GeneratedAssetDescriptor | undefined {
  if (!data.url) {
    return undefined;
  }

  return {
    kind: "generated-video",
    title: "AI atmosphere background",
    description: "Seedance completed atmosphere video",
    url: data.url,
    thumbnailUrl: data.thumbnail_url ?? data.url,
    durationMs: data.duration_ms,
    width: 1920,
    height: 1080,
    metadataJson: {
      providerJobId: data.id,
      previewRenderer: "video-url",
      fallbackRenderer: "css-atmosphere"
    }
  };
}

function createJobUpdate(data: SeedanceJobResponse): AtmosphereVideoJobUpdate {
  const status = mapSeedanceStatus(data.status, Boolean(data.url));

  return {
    provider: "seedance-video",
    providerJobId: data.id ?? "",
    providerStatus: data.status,
    status,
    progress: getProgress(data),
    asset: createPolledAsset(data),
    errorMessage: status === "failed" ? "Seedance job failed" : undefined
  };
}

export function createSeedanceVideoProvider(config: SeedanceProviderConfig): AtmosphereVideoProvider {
  const baseUrl = getSeedanceBaseUrl(config.baseUrl);

  return {
    id: "seedance-video",
    mode: "live",
    displayName: "Seedance video provider",
    capabilities: ["atmosphere-video", "image-to-video"],
    async createAtmosphereVideo(input: AtmosphereVideoRequest): Promise<AtmosphereVideoResult> {
      const response = await fetch(`${baseUrl}/video/generations`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "seedance-pro",
          prompt: input.prompt,
          duration_ms: input.durationMs,
          metadata: {
            projectId: input.projectId,
            templateId: input.templateId
          }
        })
      });

      if (!response.ok) {
        return {
          provider: "seedance-video",
          status: "failed",
          progress: 0,
          errorMessage: `Seedance request failed with ${response.status}`,
          asset: {
            kind: "generated-video",
            title: "AI atmosphere generation failed",
            description: input.prompt,
            url: "",
            thumbnailUrl: "",
            metadataJson: {}
          }
        };
      }

      const data = (await response.json()) as SeedanceJobResponse;

      return {
        provider: "seedance-video",
        providerJobId: data.id,
        status: mapSeedanceStatus(data.status, Boolean(data.url)),
        progress: getProgress(data),
        asset: {
          kind: "generated-video",
          title: "AI atmosphere background",
          description: input.prompt,
          url: data.url ?? "",
          thumbnailUrl: data.thumbnail_url ?? "",
          durationMs: input.durationMs,
          width: 1920,
          height: 1080,
          metadataJson: {
            providerJobId: data.id,
            previewRenderer: data.url ? "video-url" : "pixi-atmosphere",
            fallbackRenderer: "css-atmosphere",
            templateId: input.templateId,
            durationMs: input.durationMs
          }
        }
      };
    },
    async pollAtmosphereVideo(providerJobId: string): Promise<AtmosphereVideoJobUpdate> {
      const response = await fetch(`${baseUrl}/video/generations/${encodeURIComponent(providerJobId)}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${config.apiKey}`
        }
      });

      if (!response.ok) {
        return {
          provider: "seedance-video",
          providerJobId,
          providerStatus: `http_${response.status}`,
          status: "failed",
          progress: 0,
          errorMessage: `Seedance poll failed with ${response.status}`
        };
      }

      const data = (await response.json()) as SeedanceJobResponse;
      return createJobUpdate({ ...data, id: data.id ?? providerJobId });
    },
    async cancelAtmosphereVideo(providerJobId: string): Promise<AtmosphereVideoJobUpdate> {
      const response = await fetch(`${baseUrl}/video/generations/${encodeURIComponent(providerJobId)}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${config.apiKey}`
        }
      });

      if (!response.ok) {
        return {
          provider: "seedance-video",
          providerJobId,
          providerStatus: `http_${response.status}`,
          status: "failed",
          progress: 0,
          errorMessage: `Seedance cancel failed with ${response.status}`
        };
      }

      return {
        provider: "seedance-video",
        providerJobId,
        providerStatus: "cancelled",
        status: "failed",
        progress: 0,
        errorMessage: "Seedance job cancelled"
      };
    }
  };
}
