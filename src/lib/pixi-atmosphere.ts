export interface PixiAtmospherePalette {
  background: number;
  primary: number;
  secondary: number;
  accent: number;
}

export interface PixiParticleConfig {
  count: number;
  driftPxPerSecond: number;
  radiusMin: number;
  radiusMax: number;
  opacity: number;
  waveSpeed: number;
}

export interface PixiLightBandConfig {
  enabled: boolean;
  count: number;
  sweepSpeedPxPerSecond: number;
  widthRatio: number;
  opacity: number;
}

export interface PixiHudConfig {
  enabled: boolean;
  gridSizePx: number;
  ringCount: number;
  opacity: number;
  rotationSpeed: number;
}

export interface PixiScanLineConfig {
  enabled: boolean;
  speed: number;
  opacity: number;
}

export interface PixiAtmosphereConfig {
  resolvedStyle: "aurora-fog" | "particle-field" | "hangar-lights" | "soft-hud";
  palette: PixiAtmospherePalette;
  particles: PixiParticleConfig;
  lightBands: PixiLightBandConfig;
  hud: PixiHudConfig;
  scanLine: PixiScanLineConfig;
}

const disabledLightBands: PixiLightBandConfig = {
  enabled: false,
  count: 0,
  sweepSpeedPxPerSecond: 0,
  widthRatio: 0,
  opacity: 0
};

const disabledHud: PixiHudConfig = {
  enabled: false,
  gridSizePx: 0,
  ringCount: 0,
  opacity: 0,
  rotationSpeed: 0
};

const atmosphereConfigs: Record<PixiAtmosphereConfig["resolvedStyle"], PixiAtmosphereConfig> = {
  "aurora-fog": {
    resolvedStyle: "aurora-fog",
    palette: { background: 0x080b0d, primary: 0x9ad7cf, secondary: 0x5f8f59, accent: 0xd98f6d },
    particles: {
      count: 26,
      driftPxPerSecond: 18,
      radiusMin: 1.5,
      radiusMax: 5.5,
      opacity: 0.35,
      waveSpeed: 0.22
    },
    lightBands: disabledLightBands,
    hud: disabledHud,
    scanLine: { enabled: true, speed: 0.65, opacity: 0.38 }
  },
  "particle-field": {
    resolvedStyle: "particle-field",
    palette: { background: 0x05080f, primary: 0x9ad7cf, secondary: 0x2fd3ff, accent: 0xe7f7ff },
    particles: {
      count: 56,
      driftPxPerSecond: 34,
      radiusMin: 1,
      radiusMax: 4.5,
      opacity: 0.48,
      waveSpeed: 0.36
    },
    lightBands: disabledLightBands,
    hud: disabledHud,
    scanLine: { enabled: true, speed: 0.48, opacity: 0.28 }
  },
  "hangar-lights": {
    resolvedStyle: "hangar-lights",
    palette: { background: 0x05080f, primary: 0xdfe8e3, secondary: 0x2f817b, accent: 0xc89c3d },
    particles: {
      count: 18,
      driftPxPerSecond: 12,
      radiusMin: 1,
      radiusMax: 3,
      opacity: 0.25,
      waveSpeed: 0.16
    },
    lightBands: {
      enabled: true,
      count: 5,
      sweepSpeedPxPerSecond: 42,
      widthRatio: 0.09,
      opacity: 0.24
    },
    hud: disabledHud,
    scanLine: { enabled: true, speed: 0.58, opacity: 0.32 }
  },
  "soft-hud": {
    resolvedStyle: "soft-hud",
    palette: { background: 0x05080f, primary: 0x2f817b, secondary: 0x9ad7cf, accent: 0xc75b51 },
    particles: {
      count: 24,
      driftPxPerSecond: 16,
      radiusMin: 1,
      radiusMax: 3.5,
      opacity: 0.3,
      waveSpeed: 0.18
    },
    lightBands: disabledLightBands,
    hud: {
      enabled: true,
      gridSizePx: 56,
      ringCount: 3,
      opacity: 0.28,
      rotationSpeed: 0.32
    },
    scanLine: { enabled: true, speed: 0.35, opacity: 0.3 }
  }
};

export function getPixiAtmosphereConfig(styleName: string): PixiAtmosphereConfig {
  if (styleName === "particle-field" || styleName === "hangar-lights" || styleName === "soft-hud") {
    return atmosphereConfigs[styleName];
  }

  return atmosphereConfigs["aurora-fog"];
}
