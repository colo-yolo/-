import type { AiDraft, StoryboardShot } from "./types";
import { getTemplateById, recommendTemplateIds } from "./templates";

const DEFAULT_RECOMMENDATIONS = ["bright-hangar", "startup-scan", "combat-hud"];

function inferParams(templateId: string): Record<string, string | number | boolean> {
  const template = getTemplateById(templateId);
  const params = { ...(template?.defaultParams ?? {}) };

  if (templateId === "weapon-beam") {
    params.color = "#2f817b";
    params.intensity = 0.9;
  }

  if (templateId === "bright-hangar") {
    params.intensity = 0.78;
  }

  return params;
}

function createShot(
  templateId: string,
  index: number,
  total: number
): StoryboardShot {
  const template = getTemplateById(templateId);
  const duration = Math.floor(8000 / total);
  const startMs = index * duration;
  const endMs = index === total - 1 ? 8000 : startMs + duration;

  return {
    startMs,
    endMs,
    title: template?.name ?? "视觉段落",
    description: template?.description ?? "基于用户描述生成的视觉段落。",
    templateIds: [templateId]
  };
}

export function generateLocalAiDraft(input: string): AiDraft {
  const recommendedTemplateIds = recommendTemplateIds(input);
  const finalRecommendations =
    recommendedTemplateIds.length > 0 ? recommendedTemplateIds : DEFAULT_RECOMMENDATIONS;

  return {
    summary: `基于描述生成 ${finalRecommendations.length} 个机甲全息视觉段落。`,
    storyboard: finalRecommendations.map((templateId, index) =>
      createShot(templateId, index, finalRecommendations.length)
    ),
    recommendedTemplateIds: finalRecommendations,
    generatedParams: Object.fromEntries(
      finalRecommendations.map((templateId) => [templateId, inferParams(templateId)])
    )
  };
}
