import { createHash } from "node:crypto";
import type {
  AtmosphereVideoProvider,
  AtmosphereVideoRequest,
  AtmosphereVideoResult,
  TextGenerationProvider
} from "./types";

function createStubAssetId(input: AtmosphereVideoRequest): string {
  return createHash("sha1")
    .update(`${input.userId}:${input.projectId ?? "global"}:${input.prompt}:${input.templateId ?? "free"}`)
    .digest("hex")
    .slice(0, 16);
}

function inferStyle(prompt: string, templateId?: string): string {
  const normalized = `${prompt} ${templateId ?? ""}`.toLowerCase();

  if (normalized.includes("粒子") || normalized.includes("particle")) {
    return "particle-field";
  }

  if (normalized.includes("hud") || normalized.includes("锁定")) {
    return "soft-hud";
  }

  if (normalized.includes("机库") || normalized.includes("hangar")) {
    return "hangar-lights";
  }

  return "aurora-fog";
}

export function createStubAtmosphereProvider(): AtmosphereVideoProvider {
  return {
    id: "stub",
    mode: "stub",
    displayName: "Stub atmosphere provider",
    capabilities: ["atmosphere-video", "image-to-video"],
    async createAtmosphereVideo(input): Promise<AtmosphereVideoResult> {
      const assetId = createStubAssetId(input);
      const style = inferStyle(input.prompt, input.templateId);

      return {
        provider: "stub",
        providerJobId: `stub-job-${assetId}`,
        status: "completed",
        progress: 100,
        asset: {
          kind: "generated-video",
          title: "AI 氛围背景草稿",
          description: input.prompt.trim() || "由 stub provider 生成的动态氛围背景。",
          url: `stub://atmosphere/${assetId}`,
          thumbnailUrl: `stub://atmosphere/${assetId}/thumbnail`,
          durationMs: input.durationMs,
          width: 1920,
          height: 1080,
          tags: [style, input.templateId ?? "free-prompt"].filter(Boolean),
          metadataJson: {
            previewRenderer: "pixi-atmosphere",
            fallbackRenderer: "css-atmosphere",
            templateId: input.templateId,
            durationMs: input.durationMs,
            style
          }
        }
      };
    }
  };
}

export function createStubTextProvider(): TextGenerationProvider {
  return {
    id: "stub",
    mode: "stub",
    displayName: "Stub text provider",
    capabilities: ["llm"],
    async generateText(input) {
      return {
        provider: "stub",
        text: `氛围草案：${input.userPrompt.trim() || "低速粒子、柔和灯带、黑底高对比"}`
      };
    }
  };
}
