import { describe, expect, it } from "vitest";
import type { CompositionLayer } from "./types";
import {
  getTimelineClipStyle,
  getTimelineDurationMs,
  updateLayerTiming
} from "./timeline";

function createLayer(input: Partial<CompositionLayer> & { id: string }): CompositionLayer {
  return {
    id: input.id,
    name: input.name ?? input.id,
    templateId: input.templateId ?? "combat-hud",
    type: input.type ?? "background",
    startMs: input.startMs ?? 0,
    endMs: input.endMs ?? 4000,
    zIndex: input.zIndex ?? 0,
    visible: input.visible ?? true,
    params: input.params ?? {}
  };
}

describe("timeline helpers", () => {
  it("uses the longest layer end as the timeline duration with an 8s floor", () => {
    expect(getTimelineDurationMs([createLayer({ id: "short", endMs: 3000 })])).toBe(8000);
    expect(getTimelineDurationMs([createLayer({ id: "long", endMs: 12500 })])).toBe(12500);
  });

  it("computes clip offsets as stable percentages", () => {
    const style = getTimelineClipStyle(createLayer({ id: "clip", startMs: 2000, endMs: 6000 }), 8000);

    expect(style).toEqual({
      left: "25%",
      width: "50%"
    });
  });

  it("updates one layer timing while clamping impossible ranges", () => {
    const layers = [
      createLayer({ id: "beam", startMs: 1000, endMs: 2600 }),
      createLayer({ id: "hud", startMs: 0, endMs: 5000 })
    ];

    const next = updateLayerTiming(layers, "beam", {
      startMs: -300,
      endMs: 50
    });

    expect(next.find((layer) => layer.id === "beam")).toMatchObject({
      startMs: 0,
      endMs: 100
    });
    expect(next.find((layer) => layer.id === "hud")).toBe(layers[1]);
  });
});
