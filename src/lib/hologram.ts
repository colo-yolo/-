import type { HologramProfile, MirrorMode } from "./types";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function createDefaultHologramProfile(): HologramProfile {
  return {
    aspectRatio: "16:9",
    resolutionWidth: 1920,
    resolutionHeight: 1080,
    fps: 30,
    acrylicAngleDeg: 45,
    mirrorMode: "horizontal",
    blackThreshold: 0.08,
    brightnessFactor: 0.65,
    contrastFactor: 1.2,
    safeArea: {
      x: 0.34,
      y: 0.18,
      width: 0.32,
      height: 0.64
    }
  };
}

export function getMirrorTransform(mode: MirrorMode): string {
  const transforms: Record<MirrorMode, string> = {
    none: "scale(1, 1)",
    horizontal: "scale(-1, 1)",
    vertical: "scale(1, -1)",
    both: "scale(-1, -1)"
  };

  return transforms[mode];
}

export function clampHologramProfile(profile: HologramProfile): HologramProfile {
  return {
    ...profile,
    acrylicAngleDeg: clamp(profile.acrylicAngleDeg, 30, 60),
    blackThreshold: clamp(profile.blackThreshold, 0, 1),
    brightnessFactor: clamp(profile.brightnessFactor, 0, 1),
    contrastFactor: clamp(profile.contrastFactor, 0.5, 2)
  };
}
