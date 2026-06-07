import { getTemplateById } from "@/lib/templates";
import type { CompositionLayer } from "@/lib/types";

interface TemplateParamsPanelProps {
  layers: CompositionLayer[];
  selectedLayer?: CompositionLayer;
}

export function TemplateParamsPanel({ layers, selectedLayer }: TemplateParamsPanelProps) {
  const activeLayer = selectedLayer ?? layers[layers.length - 1];
  const template = activeLayer ? getTemplateById(activeLayer.templateId) : undefined;

  return (
    <section className="editor-panel inspector-panel">
      <h3>模板参数</h3>
      {activeLayer ? (
        <div className="form-grid">
          <p aria-label="Selected inspector layer" className="inspector-layer-summary">
            <strong>{activeLayer.name}</strong>
            <span>{template?.name ?? activeLayer.templateId}</span>
          </p>
          {Object.entries(activeLayer.params).length > 0 ? (
            Object.entries(activeLayer.params).map(([key, value]) => (
              <div className="field" key={key}>
                <label>{key}</label>
                <input readOnly value={String(value)} />
              </div>
            ))
          ) : (
            <p className="lead" style={{ fontSize: 14 }}>
              当前图层暂无可编辑参数。
            </p>
          )}
        </div>
      ) : (
        <p className="lead" style={{ fontSize: 14 }}>
          暂无图层。
        </p>
      )}
    </section>
  );
}
