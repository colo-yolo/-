import type { CompositionLayer } from "@/lib/types";

interface LayerPanelProps {
  layers: CompositionLayer[];
}

export function LayerPanel({ layers }: LayerPanelProps) {
  return (
    <aside className="editor-panel">
      <h3>图层</h3>
      <div className="stack">
        {layers.map((layer) => (
          <div key={layer.id} className="stat">
            <strong style={{ fontSize: 15 }}>{layer.name}</strong>
            <span>
              {layer.type === "interactive" ? "互动型" : "背景型"} · {layer.startMs / 1000}s-
              {layer.endMs / 1000}s
            </span>
          </div>
        ))}
      </div>
    </aside>
  );
}
