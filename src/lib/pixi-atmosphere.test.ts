import { describe, expect, it } from "vitest";
import { getPixiAtmosphereConfig } from "./pixi-atmosphere";

describe("getPixiAtmosphereConfig", () => {
  it("uses a denser drifting particle field for particle-field", () => {
    const config = getPixiAtmosphereConfig("particle-field");
    const fallback = getPixiAtmosphereConfig("unknown-style");

    expect(config.resolvedStyle).toBe("particle-field");
    expect(config.particles.count).toBeGreaterThan(fallback.particles.count);
    expect(config.particles.driftPxPerSecond).toBeGreaterThan(fallback.particles.driftPxPerSecond);
    expect(config.lightBands.enabled).toBe(false);
    expect(config.hud.enabled).toBe(false);
  });

  it("enables sweeping light bands for hangar-lights", () => {
    const config = getPixiAtmosphereConfig("hangar-lights");

    expect(config.resolvedStyle).toBe("hangar-lights");
    expect(config.lightBands.enabled).toBe(true);
    expect(config.lightBands.count).toBeGreaterThanOrEqual(4);
    expect(config.lightBands.sweepSpeedPxPerSecond).toBeGreaterThan(20);
    expect(config.hud.enabled).toBe(false);
  });

  it("enables HUD grid and rings for soft-hud", () => {
    const config = getPixiAtmosphereConfig("soft-hud");

    expect(config.resolvedStyle).toBe("soft-hud");
    expect(config.hud.enabled).toBe(true);
    expect(config.hud.gridSizePx).toBeGreaterThan(24);
    expect(config.hud.ringCount).toBeGreaterThanOrEqual(2);
    expect(config.lightBands.enabled).toBe(false);
  });

  it("falls back to aurora-fog for unknown styles", () => {
    const config = getPixiAtmosphereConfig("unknown-style");

    expect(config.resolvedStyle).toBe("aurora-fog");
    expect(config.particles.count).toBeGreaterThan(0);
    expect(config.scanLine.enabled).toBe(true);
    expect(config.palette.primary).toBeTypeOf("number");
    expect(config.palette.secondary).toBeTypeOf("number");
    expect(config.palette.accent).toBeTypeOf("number");
  });
});
