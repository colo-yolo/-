"use client";

import Link from "next/link";
import { useState } from "react";
import type { Calibration, CompositionLayer, MaterialAsset, Project } from "@/lib/types";
import { AiAssistantPanel } from "./AiAssistantPanel";
import { AtmosphereCreatorPanel } from "./AtmosphereCreatorPanel";
import { HologramPreview } from "./HologramPreview";
import { LayerPanel } from "./LayerPanel";
import { MaterialImportPanel } from "./MaterialImportPanel";
import { MaterialLibraryPanel } from "./MaterialLibraryPanel";
import { ModelCalibrationPanel } from "./ModelCalibrationPanel";
import { PreviewCanvas } from "./PreviewCanvas";
import { TemplateParamsPanel } from "./TemplateParamsPanel";
import { TimelinePanel } from "./TimelinePanel";

interface EditorWorkspaceProps {
  project: Project;
  layers: CompositionLayer[];
  materials: MaterialAsset[];
}

type PreviewMode = "screen" | "hologram";

export function EditorWorkspace({ project, layers, materials }: EditorWorkspaceProps) {
  const calibration = project.calibration as Required<Calibration>;
  const [workspaceLayers, setWorkspaceLayers] = useState(layers);
  const [selectedLayerId, setSelectedLayerId] = useState<string | undefined>(layers[0]?.id);
  const [previewMode, setPreviewMode] = useState<PreviewMode>("screen");
  const selectedLayer = workspaceLayers.find((layer) => layer.id === selectedLayerId);
  const previewModeStatus =
    previewMode === "screen" ? "Screen output active" : "Hologram simulation active";

  return (
    <section className="editor-grid editor-workspace">
      <aside className="workbench-rail">
        <div className="section-label">
          <span>素材与模板</span>
          <small>{materials.length} 个素材</small>
        </div>
        <div className="stack">
          {project.userId ? (
            <AtmosphereCreatorPanel projectId={project.id} />
          ) : (
            <section className="editor-panel atmosphere-creator">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">W7</span>
                  <h3>AI 氛围创作</h3>
                </div>
              </div>
              <p className="lead" style={{ fontSize: 13 }}>
                登录并新建云端项目后，可以生成动态背景并自动保存到我的素材。
              </p>
              <Link className="button primary" href="/projects/new">
                新建云端项目
              </Link>
            </section>
          )}
          <MaterialImportPanel projectId={project.id} />
          <MaterialLibraryPanel materials={materials} projectId={project.id} />
          <LayerPanel layers={workspaceLayers} />
        </div>
      </aside>
      <div className="editor-main">
        <div className="canvas-toolbar">
          <div>
            <span className="section-label-text">预览输出</span>
            <strong>1920x1080 · {project.hologramProfile.fps}fps</strong>
            <span className="preview-mode-status" role="status">
              {previewModeStatus}
            </span>
          </div>
          <div className="segmented-control" aria-label="预览模式">
            <button
              aria-label="Screen output view"
              aria-pressed={previewMode === "screen"}
              onClick={() => setPreviewMode("screen")}
              type="button"
            >
              屏幕视图
            </button>
            <button
              aria-label="Hologram simulation view"
              aria-pressed={previewMode === "hologram"}
              onClick={() => setPreviewMode("hologram")}
              type="button"
            >
              全息预览
            </button>
          </div>
        </div>
        <div className="editor-panel preview-card preview-card-primary">
          <h3>{previewMode === "screen" ? "屏幕输出视图" : "全息预览"}</h3>
          {previewMode === "screen" ? (
            <PreviewCanvas calibration={calibration} layers={workspaceLayers} />
          ) : (
            <HologramPreview profile={project.hologramProfile} />
          )}
        </div>
        <TimelinePanel
          layers={workspaceLayers}
          onLayersChange={setWorkspaceLayers}
          onSelectedLayerChange={setSelectedLayerId}
          projectId={project.userId ? project.id : undefined}
          selectedLayerId={selectedLayerId}
        />
      </div>
      <aside className="workbench-rail">
        <div className="section-label">
          <span>调整</span>
          <small>参数与标定</small>
        </div>
        <div className="stack">
          <TemplateParamsPanel layers={workspaceLayers} selectedLayer={selectedLayer} />
          <ModelCalibrationPanel calibration={calibration} />
          <AiAssistantPanel prompt="白色机甲在机库启动，HUD 锁定后发射蓝色光束" />
        </div>
      </aside>
    </section>
  );
}
