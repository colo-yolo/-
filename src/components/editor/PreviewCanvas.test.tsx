// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Calibration, CompositionLayer } from "@/lib/types";
import { PreviewCanvas } from "./PreviewCanvas";

const calibration: Required<Calibration> = {
  modelBounds: { x: 0.37, y: 0.17, width: 0.27, height: 0.69 },
  modelCenter: { x: 0.5, y: 0.5 },
  groundAnchor: { x: 0.5, y: 0.85 },
  headAnchor: { x: 0.5, y: 0.25 },
  weaponAnchor: { x: 0.69, y: 0.43 },
  safeArea: { x: 0.32, y: 0.12, width: 0.37, height: 0.79 }
};

describe("PreviewCanvas", () => {
  it("renders a generated material layer as a dynamic atmosphere background", () => {
    const layer: CompositionLayer = {
      id: "layer-material",
      name: "蓝色粒子氛围",
      templateId: "material-video",
      type: "background",
      startMs: 0,
      endMs: 8000,
      zIndex: -10,
      visible: true,
      params: {
        style: "particle-field"
      },
      sourceMaterialId: "material-1",
      materialUrl: "stub://atmosphere/particle",
      previewRenderer: "pixi-atmosphere"
    };

    render(<PreviewCanvas calibration={calibration} layers={[layer]} />);

    expect(screen.getByLabelText("动态氛围背景素材")).toBeTruthy();
    expect(screen.getByLabelText("PixiJS 动态氛围渲染层")).toBeTruthy();
  });

  it("renders uploaded video and image material URLs as media backgrounds", () => {
    const videoLayer: CompositionLayer = {
      id: "layer-video",
      name: "参考视频",
      templateId: "material-video",
      type: "background",
      startMs: 0,
      endMs: 8000,
      zIndex: -10,
      visible: true,
      params: { style: "hangar-lights" },
      materialUrl: "https://cdn.example.test/hangar.mp4",
      previewRenderer: "video-url"
    };
    const imageLayer: CompositionLayer = {
      ...videoLayer,
      id: "layer-image",
      name: "参考图片",
      materialUrl: "https://cdn.example.test/hangar.jpg",
      previewRenderer: "image-url"
    };

    render(<PreviewCanvas calibration={calibration} layers={[videoLayer, imageLayer]} />);

    expect(screen.getByLabelText("上传视频背景素材")).toBeTruthy();
    expect(screen.getByLabelText("上传图片背景素材")).toBeTruthy();
  });
});
