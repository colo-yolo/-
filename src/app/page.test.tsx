// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { MaterialAsset, Project } from "@/lib/types";
import HomePage from "./page";

const project: Project = {
  id: "project-1",
  userId: "user-1",
  name: "桌面展示柜",
  description: "最近编辑的云端项目",
  thumbnailGradient: "linear-gradient(135deg, #f7f8f4, #cfe6de)",
  updatedAt: "2026-06-07T00:00:00.000Z",
  layerIds: [],
  hologramProfile: {
    aspectRatio: "16:9",
    resolutionWidth: 1920,
    resolutionHeight: 1080,
    fps: 30,
    acrylicAngleDeg: 45,
    mirrorMode: "horizontal",
    blackThreshold: 0.08,
    brightnessFactor: 0.65,
    contrastFactor: 1.2,
    safeArea: { x: 0.1, y: 0.1, width: 0.8, height: 0.8 }
  },
  calibration: {
    modelBounds: { x: 0.4, y: 0.2, width: 0.2, height: 0.6 }
  }
};

const material: MaterialAsset = {
  id: "material-1",
  userId: "user-1",
  projectId: "project-1",
  kind: "generated-video",
  title: "低速星云",
  description: "柔和粒子背景",
  source: "user-generated",
  url: "stub://atmosphere/material-1",
  thumbnailUrl: "stub://atmosphere/material-1/thumbnail",
  durationMs: 8000,
  width: 1920,
  height: 1080,
  originJobId: "job-1",
  sourcePrompt: "低速星云",
  tags: ["particle-field"],
  metadataJson: { previewRenderer: "css-atmosphere", style: "particle-field" },
  createdAt: "2026-06-07T00:00:00.000Z"
};

vi.mock("@/lib/projects", () => ({
  listProjects: vi.fn(async () => [project])
}));

vi.mock("@/lib/materials", () => ({
  listCurrentUserMaterials: vi.fn(async () => [material])
}));

describe("HomePage", () => {
  it("renders a creator workbench first screen", async () => {
    render(await HomePage());

    expect(screen.getByText("创作流")).toBeTruthy();
    expect(screen.getByText("AI 氛围入口")).toBeTruthy();
    expect(screen.getAllByText("我的素材").length).toBeGreaterThan(0);
    expect(screen.getByText("运营预设")).toBeTruthy();
    expect(screen.getByText("低速星云")).toBeTruthy();
  });
});
