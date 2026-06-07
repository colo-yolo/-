import { normalizeCalibration } from "@/lib/calibration";
import { createDefaultHologramProfile } from "@/lib/hologram";
import type { CompositionLayer, Project } from "@/lib/types";

const baseProfile = createDefaultHologramProfile();

export const demoLayers: CompositionLayer[] = [
  {
    id: "layer-hangar",
    name: "明亮机库背景",
    templateId: "bright-hangar",
    type: "background",
    startMs: 0,
    endMs: 8000,
    zIndex: 0,
    visible: true,
    params: {
      color: "#f4f7fb",
      accentColor: "#2f817b",
      warningColor: "#c89c3d",
      intensity: 0.78
    }
  },
  {
    id: "layer-hud",
    name: "战斗 HUD 锁定",
    templateId: "combat-hud",
    type: "background",
    startMs: 1200,
    endMs: 7600,
    zIndex: 1,
    visible: true,
    params: {
      color: "#2f817b",
      secondaryColor: "#c75b51",
      gridOpacity: 0.24,
      intensity: 0.8
    }
  },
  {
    id: "layer-scan",
    name: "启动扫描线",
    templateId: "startup-scan",
    type: "interactive",
    startMs: 1600,
    endMs: 4200,
    zIndex: 2,
    visible: true,
    params: {
      color: "#2f817b",
      speed: 1,
      thickness: 3,
      intensity: 0.85
    },
    anchorBinding: {
      modelCenter: "modelCenter"
    }
  },
  {
    id: "layer-beam",
    name: "右臂武器光束",
    templateId: "weapon-beam",
    type: "interactive",
    startMs: 5200,
    endMs: 7800,
    zIndex: 3,
    visible: true,
    params: {
      color: "#2f817b",
      length: 0.7,
      angle: 0,
      intensity: 0.9
    },
    anchorBinding: {
      weaponAnchor: "weaponAnchor"
    }
  }
];

const calibration = normalizeCalibration({
  modelBounds: {
    x: 0.37,
    y: 0.17,
    width: 0.27,
    height: 0.69
  },
  weaponAnchor: {
    x: 0.69,
    y: 0.43
  }
});

export const demoProjects: Project[] = [
  {
    id: "demo-rx-workbench",
    name: "白蓝红机甲启动展示",
    description: "明亮机库、HUD 锁定、扫描线和武器光束的 8 秒横屏演示项目。",
    thumbnailGradient: "linear-gradient(135deg, #f7f8f4 0%, #dbe9e2 46%, #c89c3d 100%)",
    updatedAt: "2026-06-05T05:00:00.000Z",
    hologramProfile: baseProfile,
    calibration,
    layerIds: demoLayers.map((layer) => layer.id)
  },
  {
    id: "demo-energy-field",
    name: "蓝色能量环展示",
    description: "围绕模型中心扩散的蓝色能量环和粒子光场。",
    thumbnailGradient: "linear-gradient(135deg, #f7f8f4 0%, #cfe6de 55%, #c75b51 100%)",
    updatedAt: "2026-06-04T09:30:00.000Z",
    hologramProfile: {
      ...baseProfile,
      blackThreshold: 0.1,
      brightnessFactor: 0.7
    },
    calibration,
    layerIds: ["layer-hangar", "layer-hud", "layer-scan"]
  }
];
