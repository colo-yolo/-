import { describe, expect, it } from "vitest";
import { getTemplateById, recommendTemplateIds, templatePresets } from "./templates";

describe("template registry", () => {
  it("contains six MVP templates with background and interactive coverage", () => {
    expect(templatePresets).toHaveLength(6);
    expect(templatePresets.filter((template) => template.type === "background")).toHaveLength(3);
    expect(templatePresets.filter((template) => template.type === "interactive")).toHaveLength(3);
  });

  it("marks weapon beam as an interactive template that needs weapon anchor", () => {
    const template = getTemplateById("weapon-beam");

    expect(template?.type).toBe("interactive");
    expect(template?.requiredAnchors).toContain("weaponAnchor");
  });

  it("recommends templates from Chinese creative keywords", () => {
    const result = recommendTemplateIds("明亮机库启动，蓝色扫描线经过模型，右手发出光束");

    expect(result).toEqual(["bright-hangar", "startup-scan", "weapon-beam"]);
  });
});
