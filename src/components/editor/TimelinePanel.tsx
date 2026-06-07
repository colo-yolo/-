"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";
import type { CompositionLayer } from "@/lib/types";
import {
  formatTimelineSeconds,
  getTimelineClipStyle,
  getTimelineDurationMs,
  updateLayerTiming
} from "@/lib/timeline";

interface TimelinePanelProps {
  layers: CompositionLayer[];
  projectId?: string;
  selectedLayerId?: string;
  onSelectedLayerChange?: (layerId: string) => void;
  onLayersChange?: (layers: CompositionLayer[]) => void;
}

type LayerPatch = {
  startMs?: number;
  endMs?: number;
  visible?: boolean;
  zIndex?: number;
};

type SaveStatus = "idle" | "dirty" | "saving" | "saved" | "failed";

function getTimingLabel(layer: CompositionLayer): string {
  return `${formatTimelineSeconds(layer.startMs)} - ${formatTimelineSeconds(layer.endMs)}`;
}

function toInputSeconds(milliseconds: number): string {
  return (milliseconds / 1000).toFixed(1);
}

function getInputMilliseconds(event: ChangeEvent<HTMLInputElement>): number {
  return Math.round(Number(event.target.value || 0) * 1000);
}

function applyLayerPatch(
  layers: CompositionLayer[],
  layerId: string,
  patch: LayerPatch
): CompositionLayer[] {
  const timedLayers =
    typeof patch.startMs === "number" || typeof patch.endMs === "number"
      ? updateLayerTiming(layers, layerId, {
          startMs: patch.startMs,
          endMs: patch.endMs
        })
      : layers;

  return timedLayers.map((layer) => {
    if (layer.id !== layerId) {
      return layer;
    }

    return {
      ...layer,
      visible: typeof patch.visible === "boolean" ? patch.visible : layer.visible,
      zIndex: typeof patch.zIndex === "number" ? patch.zIndex : layer.zIndex
    };
  });
}

async function readErrorMessage(response: Response): Promise<string> {
  const payload = (await response.json().catch(() => undefined)) as
    | { error?: string }
    | undefined;

  return payload?.error ?? "Layer changes failed";
}

export function TimelinePanel({
  layers,
  projectId,
  selectedLayerId,
  onSelectedLayerChange,
  onLayersChange
}: TimelinePanelProps) {
  const [localLayers, setLocalLayers] = useState(layers);
  const [localSelectedLayerId, setLocalSelectedLayerId] = useState<string>();
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [saveMessage, setSaveMessage] = useState<string>();
  const [dirtyMessage, setDirtyMessage] = useState<string>();
  const [playheadMs, setPlayheadMs] = useState(0);
  const activeSelectedLayerId = selectedLayerId ?? localSelectedLayerId;
  const timelineDurationMs = useMemo(() => getTimelineDurationMs(localLayers), [localLayers]);
  const selectedLayer = localLayers.find((layer) => layer.id === activeSelectedLayerId);

  useEffect(() => {
    setLocalLayers(layers);
  }, [layers]);

  function selectLayer(layerId: string) {
    setLocalSelectedLayerId(layerId);
    onSelectedLayerChange?.(layerId);
  }

  async function persistLayerPatch(layerId: string, patch: LayerPatch) {
    if (!projectId) {
      return;
    }

    setSaveStatus("saving");
    setSaveMessage("Saving layer changes");

    const response = await fetch(`/api/projects/${projectId}/layers/${layerId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(patch)
    });

    if (!response.ok) {
      setSaveStatus("failed");
      setDirtyMessage(undefined);
      setSaveMessage(await readErrorMessage(response));
      return;
    }

    setSaveStatus("saved");
    setDirtyMessage(undefined);
    setSaveMessage("Layer changes saved");
  }

  function updateSelectedLayer(patch: LayerPatch) {
    if (!activeSelectedLayerId) {
      return;
    }

    setLocalLayers((currentLayers) => {
      const nextLayers = applyLayerPatch(currentLayers, activeSelectedLayerId, patch);
      onLayersChange?.(nextLayers);
      return nextLayers;
    });
    setSaveStatus("dirty");
    setDirtyMessage("Unsaved layer changes");
    void persistLayerPatch(activeSelectedLayerId, patch);
  }

  return (
    <section className="editor-panel timeline-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">时间线</span>
          <h3>图层片段 · {formatTimelineSeconds(timelineDurationMs)}</h3>
        </div>
        <span className="badge">{localLayers.length} layers</span>
      </div>
      {saveMessage ? (
        <span
          aria-live="polite"
          className={`inline-status status-${saveStatus}`}
          role="status"
        >
          {saveMessage}
        </span>
      ) : null}
      {dirtyMessage ? (
        <span className="inline-status status-dirty" role="status">
          {dirtyMessage}
        </span>
      ) : null}
      <div className="timeline-playhead-shell">
        <label htmlFor="timeline-playhead">Playhead {formatTimelineSeconds(playheadMs)}</label>
        <input
          aria-label="Timeline playhead"
          id="timeline-playhead"
          max={(timelineDurationMs / 1000).toFixed(1)}
          min={0}
          onChange={(event) => setPlayheadMs(Math.round(Number(event.target.value || 0) * 1000))}
          step={0.1}
          type="range"
          value={toInputSeconds(playheadMs)}
        />
      </div>
      <div className="timeline">
        {localLayers.map((layer) => {
          const isSelected = layer.id === activeSelectedLayerId;

          return (
            <div className="timeline-row" data-selected={isSelected} key={layer.id}>
              <button
                aria-label={`Select layer ${layer.name}`}
                aria-pressed={isSelected}
                className="timeline-layer-button"
                onClick={() => selectLayer(layer.id)}
                type="button"
              >
                <span className="timeline-layer-title">{layer.name}</span>
                <span className="timeline-layer-time">{getTimingLabel(layer)}</span>
                <span className="badge">z{layer.zIndex}</span>
              </button>
              <div className="timeline-track">
                <button
                  aria-label={`Select clip ${layer.name}`}
                  className="timeline-clip"
                  data-selected={isSelected}
                  onClick={() => selectLayer(layer.id)}
                  style={getTimelineClipStyle(layer, timelineDurationMs)}
                  type="button"
                />
              </div>
            </div>
          );
        })}
      </div>
      {selectedLayer ? (
        <div aria-label="Layer timing controls" className="timeline-controls">
          <strong aria-label="Selected layer summary">
            {selectedLayer.name} · {getTimingLabel(selectedLayer)}
          </strong>
          <div className="timeline-input-grid">
            <div className="field">
              <label htmlFor="timeline-start">开始秒</label>
              <input
                aria-label="Layer start seconds"
                id="timeline-start"
                min={0}
                onChange={(event) => updateSelectedLayer({ startMs: getInputMilliseconds(event) })}
                step={0.1}
                type="number"
                value={toInputSeconds(selectedLayer.startMs)}
              />
            </div>
            <div className="field">
              <label htmlFor="timeline-end">结束秒</label>
              <input
                aria-label="Layer end seconds"
                id="timeline-end"
                min={0.1}
                onChange={(event) => updateSelectedLayer({ endMs: getInputMilliseconds(event) })}
                step={0.1}
                type="number"
                value={toInputSeconds(selectedLayer.endMs)}
              />
            </div>
            <label className="toggle-row">
              <input
                aria-label="Layer visible"
                checked={selectedLayer.visible}
                onChange={(event) => updateSelectedLayer({ visible: event.currentTarget.checked })}
                type="checkbox"
              />
              <span>可见</span>
            </label>
            <div className="field">
              <label htmlFor="timeline-z-index">层级</label>
              <input
                aria-label="Layer z-index"
                id="timeline-z-index"
                onChange={(event) => updateSelectedLayer({ zIndex: Number(event.target.value || 0) })}
                step={1}
                type="number"
                value={selectedLayer.zIndex}
              />
            </div>
          </div>
        </div>
      ) : (
        <p className="lead timeline-hint">选择一个图层片段后可调整 start/end、可见性和层级。</p>
      )}
    </section>
  );
}
