import type { TemplatePreset } from "./types";

export const templatePresets: TemplatePreset[] = [
  {
    id: "bright-hangar",
    name: "明亮机库",
    type: "background",
    category: "background",
    description: "白灰机库空间、蓝色灯条和黄色警示线，适合作为常驻展示背景。",
    requiredAnchors: [],
    defaultParams: {
      color: "#f4f7fb",
      accentColor: "#2f8cff",
      warningColor: "#ffcc26",
      intensity: 0.75
    },
    keywords: ["机库", "背景", "明亮", "启动", "hangar"]
  },
  {
    id: "particle-field",
    name: "粒子光场",
    type: "background",
    category: "background",
    description: "蓝白粒子和轻微漂浮光点，增强全息空间层次。",
    requiredAnchors: [],
    defaultParams: {
      color: "#71d8ff",
      density: 48,
      speed: 0.35,
      intensity: 0.6
    },
    keywords: ["粒子", "光点", "星尘", "空间", "particle"]
  },
  {
    id: "combat-hud",
    name: "战斗 HUD",
    type: "background",
    category: "hud",
    description: "锁定框、网格线和状态提示，使用通用机甲科幻语言。",
    requiredAnchors: [],
    defaultParams: {
      color: "#1677ff",
      secondaryColor: "#ff3b30",
      gridOpacity: 0.24,
      intensity: 0.8
    },
    keywords: ["hud", "HUD", "锁定", "界面", "战斗"]
  },
  {
    id: "startup-scan",
    name: "启动扫描线",
    type: "interactive",
    category: "scan",
    description: "扫描线沿模型主体移动，突出启动和检测过程。",
    requiredAnchors: ["modelCenter"],
    defaultParams: {
      color: "#2f8cff",
      speed: 1,
      thickness: 3,
      intensity: 0.85
    },
    keywords: ["扫描", "启动", "检测", "scan"]
  },
  {
    id: "energy-ring",
    name: "能量环",
    type: "interactive",
    category: "energy",
    description: "能量环围绕模型中心或脚底扩散。",
    requiredAnchors: ["modelCenter"],
    defaultParams: {
      color: "#27d3ff",
      radius: 0.32,
      pulseSpeed: 0.8,
      intensity: 0.85
    },
    keywords: ["能量", "环", "护盾", "环绕", "energy"]
  },
  {
    id: "weapon-beam",
    name: "武器光束",
    type: "interactive",
    category: "beam",
    description: "从武器锚点发出高亮光束，适合炮口或剑光效果。",
    requiredAnchors: ["weaponAnchor"],
    defaultParams: {
      color: "#2f8cff",
      length: 0.7,
      angle: 0,
      intensity: 0.9
    },
    keywords: ["光束", "武器", "发射", "炮", "beam"]
  }
];

export function getTemplateById(id: string): TemplatePreset | undefined {
  return templatePresets.find((template) => template.id === id);
}

export function recommendTemplateIds(input: string): string[] {
  const normalized = input.toLowerCase();
  const matches = templatePresets.filter((template) =>
    template.keywords.some((keyword) => normalized.includes(keyword.toLowerCase()))
  );

  return [...new Set(matches.map((template) => template.id))].slice(0, 4);
}
