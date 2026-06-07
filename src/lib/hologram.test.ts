import { describe, expect, it } from "vitest";
import {
  clampHologramProfile,
  createDefaultHologramProfile,
  getMirrorTransform
} from "./hologram";

describe("hologram profile", () => {
  it("creates a 16:9 1920x1080 30fps default profile", () => {
    const profile = createDefaultHologramProfile();

    expect(profile.aspectRatio).toBe("16:9");
    expect(profile.resolutionWidth).toBe(1920);
    expect(profile.resolutionHeight).toBe(1080);
    expect(profile.fps).toBe(30);
    expect(profile.acrylicAngleDeg).toBe(45);
    expect(profile.mirrorMode).toBe("horizontal");
  });

  it("returns CSS transforms for mirror modes", () => {
    expect(getMirrorTransform("none")).toBe("scale(1, 1)");
    expect(getMirrorTransform("horizontal")).toBe("scale(-1, 1)");
    expect(getMirrorTransform("vertical")).toBe("scale(1, -1)");
    expect(getMirrorTransform("both")).toBe("scale(-1, -1)");
  });

  it("clamps optical controls into safe ranges", () => {
    const profile = clampHologramProfile({
      ...createDefaultHologramProfile(),
      blackThreshold: 2,
      brightnessFactor: -0.2,
      contrastFactor: 5,
      acrylicAngleDeg: 75
    });

    expect(profile.blackThreshold).toBe(1);
    expect(profile.brightnessFactor).toBe(0);
    expect(profile.contrastFactor).toBe(2);
    expect(profile.acrylicAngleDeg).toBe(60);
  });
});
