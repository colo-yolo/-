"use client";

import { getPixiAtmosphereConfig } from "@/lib/pixi-atmosphere";
import { useEffect, useRef } from "react";

interface PixiAtmosphereLayerProps {
  styleName: string;
}

export function PixiAtmosphereLayer({ styleName }: PixiAtmosphereLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    if (!canvas || typeof window === "undefined" || navigator.userAgent.includes("jsdom")) {
      return undefined;
    }

    const targetCanvas = canvas;

    async function mountPixi() {
      const { Application, Graphics } = await import("pixi.js");

      if (cancelled) {
        return;
      }

      const app = new Application();
      await app.init({
        canvas: targetCanvas,
        backgroundAlpha: 0,
        antialias: true,
        resizeTo: targetCanvas.parentElement ?? undefined
      });

      const field = new Graphics();
      app.stage.addChild(field);

      const draw = () => {
        const width = app.renderer.width;
        const height = app.renderer.height;
        const time = performance.now() / 1000;
        const config = getPixiAtmosphereConfig(styleName);
        const { palette } = config;

        field.clear();
        field.rect(0, 0, width, height).fill({ color: palette.background, alpha: 0.1 });

        for (let index = 0; index < config.particles.count; index += 1) {
          const phase = index * 1.7;
          const x = (Math.sin(time * config.particles.waveSpeed + phase) * 0.5 + 0.5) * width;
          const y =
            ((index * 47 + time * config.particles.driftPxPerSecond) %
              Math.max(height + config.particles.radiusMax * 2, 1)) -
            config.particles.radiusMax;
          const radiusRange = config.particles.radiusMax - config.particles.radiusMin;
          const radius = config.particles.radiusMin + ((index % 5) / 4) * radiusRange;
          const color = index % 3 === 0 ? palette.accent : index % 2 === 0 ? palette.secondary : palette.primary;
          const alpha = config.particles.opacity * (0.72 + Math.sin(time * 0.8 + phase) * 0.18);
          field.circle(x, y, radius).fill({ color, alpha });
        }

        if (config.lightBands.enabled) {
          const bandWidth = Math.max(width * config.lightBands.widthRatio, 26);
          const travelWidth = Math.max(width + bandWidth * 2, 1);

          for (let index = 0; index < config.lightBands.count; index += 1) {
            const x =
              ((time * config.lightBands.sweepSpeedPxPerSecond +
                (index * travelWidth) / Math.max(config.lightBands.count, 1)) %
                travelWidth) -
              bandWidth;
            const color = index % 2 === 0 ? palette.primary : palette.secondary;
            field.rect(x, 0, bandWidth, height).fill({ color, alpha: config.lightBands.opacity });
            field
              .rect(x + bandWidth * 0.5, 0, 2, height)
              .fill({ color: palette.accent, alpha: config.lightBands.opacity * 0.9 });
          }
        }

        if (config.hud.enabled) {
          const gridSize = config.hud.gridSizePx;
          const gridOffset = (time * config.hud.rotationSpeed * 18) % gridSize;

          for (let x = -gridOffset; x < width; x += gridSize) {
            field.rect(x, 0, 1, height).fill({ color: palette.primary, alpha: config.hud.opacity * 0.55 });
          }

          for (let y = -gridOffset; y < height; y += gridSize) {
            field.rect(0, y, width, 1).fill({ color: palette.secondary, alpha: config.hud.opacity * 0.45 });
          }

          const centerX = width * 0.5;
          const centerY = height * 0.5;
          const baseRadius = Math.min(width, height) * 0.16;

          for (let index = 0; index < config.hud.ringCount; index += 1) {
            const radius = baseRadius + index * 28 + Math.sin(time + index) * 3;
            field
              .circle(centerX, centerY, radius)
              .stroke({ color: index % 2 === 0 ? palette.secondary : palette.accent, alpha: config.hud.opacity, width: 1.4 });
          }

          for (let index = 0; index < 16; index += 1) {
            const angle = (index / 16) * Math.PI * 2 + time * config.hud.rotationSpeed;
            const innerRadius = baseRadius + 86;
            const outerRadius = innerRadius + 12;
            field
              .moveTo(centerX + Math.cos(angle) * innerRadius, centerY + Math.sin(angle) * innerRadius)
              .lineTo(centerX + Math.cos(angle) * outerRadius, centerY + Math.sin(angle) * outerRadius)
              .stroke({ color: palette.primary, alpha: config.hud.opacity * 0.8, width: 1.2 });
          }
        }

        if (config.scanLine.enabled) {
          const scanY = (Math.sin(time * config.scanLine.speed) * 0.5 + 0.5) * height;
          field.rect(width * 0.12, scanY, width * 0.76, 2).fill({ color: palette.primary, alpha: config.scanLine.opacity });
          field.rect(0, scanY + 10, width, 1).fill({ color: palette.secondary, alpha: config.scanLine.opacity * 0.35 });
        }
      };

      app.ticker.add(draw);
      cleanup = () => {
        app.ticker.remove(draw);
        app.destroy(false);
      };
    }

    void mountPixi();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [styleName]);

  return (
    <canvas
      aria-label="PixiJS 动态氛围渲染层"
      className="pixi-atmosphere-canvas"
      data-resolved-style={getPixiAtmosphereConfig(styleName).resolvedStyle}
      data-style={styleName}
      ref={canvasRef}
    />
  );
}
