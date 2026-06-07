import { describe, expect, it } from "vitest";
import {
  expandSafeArea,
  getAnchor,
  mapPointToResolution,
  normalizeCalibration
} from "./calibration";
import type { Calibration } from "./types";

const calibration: Calibration = {
  modelBounds: { x: 0.35, y: 0.18, width: 0.3, height: 0.68 },
  weaponAnchor: { x: 0.72, y: 0.44 }
};

describe("calibration helpers", () => {
  it("maps normalized points to output resolution", () => {
    expect(mapPointToResolution({ x: 0.5, y: 0.25 }, 1920, 1080)).toEqual({
      x: 960,
      y: 270
    });
  });

  it("falls back to model center when an anchor is missing", () => {
    expect(getAnchor(calibration, "modelCenter")).toEqual({ x: 0.5, y: 0.52 });
    expect(getAnchor(calibration, "weaponAnchor")).toEqual({ x: 0.72, y: 0.44 });
    expect(getAnchor(calibration, "headAnchor")).toEqual({ x: 0.5, y: 0.52 });
  });

  it("expands safe area while keeping it inside normalized bounds", () => {
    expect(expandSafeArea({ x: 0.02, y: 0.03, width: 0.2, height: 0.2 }, 0.1)).toEqual({
      x: 0,
      y: 0,
      width: 0.32,
      height: 0.33
    });
  });

  it("normalizes calibration with generated center and safe area", () => {
    const result = normalizeCalibration(calibration);

    expect(result.modelCenter).toEqual({ x: 0.5, y: 0.52 });
    expect(result.safeArea).toEqual({ x: 0.3, y: 0.13, width: 0.4, height: 0.78 });
  });
});
