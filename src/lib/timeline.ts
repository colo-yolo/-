import type { CompositionLayer } from "./types";

const DEFAULT_TIMELINE_DURATION_MS = 8000;
const MIN_LAYER_DURATION_MS = 100;

export interface TimelineClipStyle {
  left: string;
  width: string;
}

export interface LayerTimingPatch {
  startMs?: number;
  endMs?: number;
}

function clampNonNegative(value: number): number {
  return Math.max(0, Math.round(value));
}

function formatPercent(value: number): string {
  return `${Number(value.toFixed(3))}%`;
}

export function getTimelineDurationMs(layers: CompositionLayer[]): number {
  const longestLayerMs = layers.reduce((duration, layer) => Math.max(duration, layer.endMs), 0);

  return Math.max(DEFAULT_TIMELINE_DURATION_MS, longestLayerMs);
}

export function getTimelineClipStyle(
  layer: CompositionLayer,
  timelineDurationMs: number
): TimelineClipStyle {
  const safeDuration = Math.max(MIN_LAYER_DURATION_MS, timelineDurationMs);
  const left = (Math.max(0, layer.startMs) / safeDuration) * 100;
  const width = (Math.max(MIN_LAYER_DURATION_MS, layer.endMs - layer.startMs) / safeDuration) * 100;

  return {
    left: formatPercent(left),
    width: formatPercent(Math.min(100, width))
  };
}

export function updateLayerTiming(
  layers: CompositionLayer[],
  layerId: string,
  patch: LayerTimingPatch
): CompositionLayer[] {
  return layers.map((layer) => {
    if (layer.id !== layerId) {
      return layer;
    }

    const startMs = clampNonNegative(patch.startMs ?? layer.startMs);
    const requestedEndMs = clampNonNegative(patch.endMs ?? layer.endMs);
    const endMs = Math.max(startMs + MIN_LAYER_DURATION_MS, requestedEndMs);

    return {
      ...layer,
      startMs,
      endMs
    };
  });
}

export function formatTimelineSeconds(milliseconds: number): string {
  return `${(milliseconds / 1000).toFixed(1)}s`;
}
