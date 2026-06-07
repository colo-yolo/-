import type { AnchorName, Calibration, Point, Rect } from "./types";

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const round = (value: number) => Math.round(value * 1000) / 1000;

export function mapPointToResolution(
  point: Point,
  width: number,
  height: number
): Point {
  return {
    x: Math.round(point.x * width),
    y: Math.round(point.y * height)
  };
}

export function getModelCenter(calibration: Calibration): Point {
  if (calibration.modelCenter) {
    return calibration.modelCenter;
  }

  return {
    x: round(calibration.modelBounds.x + calibration.modelBounds.width / 2),
    y: round(calibration.modelBounds.y + calibration.modelBounds.height / 2)
  };
}

export function getAnchor(calibration: Calibration, anchorName: AnchorName): Point {
  if (anchorName === "modelCenter") {
    return getModelCenter(calibration);
  }

  return calibration[anchorName] ?? getModelCenter(calibration);
}

export function expandSafeArea(rect: Rect, padding: number): Rect {
  const x = clamp01(rect.x - padding);
  const y = clamp01(rect.y - padding);
  const right = clamp01(rect.x + rect.width + padding);
  const bottom = clamp01(rect.y + rect.height + padding);

  return {
    x: round(x),
    y: round(y),
    width: round(right - x),
    height: round(bottom - y)
  };
}

export function normalizeCalibration(calibration: Calibration): Required<Calibration> {
  const modelCenter = getModelCenter(calibration);

  return {
    modelBounds: calibration.modelBounds,
    modelCenter,
    groundAnchor:
      calibration.groundAnchor ??
      ({
        x: modelCenter.x,
        y: round(calibration.modelBounds.y + calibration.modelBounds.height)
      } satisfies Point),
    headAnchor:
      calibration.headAnchor ??
      ({
        x: modelCenter.x,
        y: calibration.modelBounds.y
      } satisfies Point),
    weaponAnchor: calibration.weaponAnchor ?? modelCenter,
    safeArea: calibration.safeArea ?? expandSafeArea(calibration.modelBounds, 0.05)
  };
}
