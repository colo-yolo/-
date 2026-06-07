import { describe, expect, it } from "vitest";
import { generateLocalAiDraft } from "./ai";

describe("local AI draft", () => {
  it("generates storyboard and parameters without external provider", () => {
    const draft = generateLocalAiDraft("白色机甲在机库启动，HUD 锁定后发射蓝色光束");

    expect(draft.recommendedTemplateIds).toEqual([
      "bright-hangar",
      "combat-hud",
      "startup-scan",
      "weapon-beam"
    ]);
    expect(draft.storyboard).toHaveLength(4);
    expect(draft.generatedParams["weapon-beam"]).toMatchObject({
      color: "#2f817b",
      intensity: 0.9
    });
  });
});
