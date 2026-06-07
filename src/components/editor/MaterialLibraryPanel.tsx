"use client";

import { useMemo, useState } from "react";
import type { MaterialAsset } from "@/lib/types";
import { AddMaterialButton } from "./AddMaterialButton";

interface MaterialLibraryPanelProps {
  projectId: string;
  materials: MaterialAsset[];
}

type MaterialFilter = "all" | "generated" | "uploaded" | "video" | "image";
type CopyPromptResult = "copied" | "failed";

interface CopyFeedback {
  materialId: string;
  label: string;
  tone: "success" | "failed";
}

const filterTabs: Array<{ id: MaterialFilter; label: string; match: (material: MaterialAsset) => boolean }> = [
  { id: "all", label: "全部", match: () => true },
  { id: "generated", label: "AI 生成", match: (material) => material.source === "user-generated" },
  { id: "uploaded", label: "用户导入", match: (material) => material.source === "user-uploaded" },
  { id: "video", label: "视频", match: (material) => material.kind.endsWith("video") },
  { id: "image", label: "图片", match: (material) => material.kind.endsWith("image") }
];

const inspirationPresets = [
  {
    title: "Low-speed star field",
    description: "细粒子、低运动量、适合黑底展示。"
  },
  {
    title: "Hangar cold lights",
    description: "灯带扫过但不过度抢占主体。"
  },
  {
    title: "Soft HUD grid",
    description: "保留科技感，同时降低参数后台感。"
  }
];

function getMaterialStyle(material: MaterialAsset): string {
  const style = material.metadataJson.style;
  return typeof style === "string" ? style : material.tags?.[0] ?? "aurora-fog";
}

function formatDuration(durationMs?: number): string | undefined {
  return typeof durationMs === "number" ? `${(durationMs / 1000).toFixed(1)}s` : undefined;
}

function getSourceLabel(material: MaterialAsset): string {
  return material.source === "user-generated" ? "AI 生成" : "用户导入";
}

function getMediaLabel(material: MaterialAsset): string {
  return material.kind.endsWith("image") ? "图片" : "视频";
}

function getPreviewRenderer(material: MaterialAsset): string | undefined {
  const renderer = material.metadataJson.previewRenderer;
  return typeof renderer === "string" ? renderer : undefined;
}

function matchesSearch(material: MaterialAsset, query: string): boolean {
  if (!query) {
    return true;
  }

  const haystack = [
    material.title,
    material.description,
    material.sourcePrompt,
    ...material.tags
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(query);
}

async function copyPrompt(material: MaterialAsset): Promise<CopyPromptResult> {
  if (!material.sourcePrompt || !navigator.clipboard) {
    return "failed";
  }

  try {
    await navigator.clipboard.writeText(material.sourcePrompt);
    return "copied";
  } catch {
    return "failed";
  }
}

export function MaterialLibraryPanel({ projectId, materials }: MaterialLibraryPanelProps) {
  const [activeFilter, setActiveFilter] = useState<MaterialFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewMaterial, setPreviewMaterial] = useState<MaterialAsset>();
  const [copyFeedback, setCopyFeedback] = useState<CopyFeedback>();
  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredMaterials = useMemo(() => {
    const activeTab = filterTabs.find((tab) => tab.id === activeFilter) ?? filterTabs[0];

    return materials.filter(
      (material) => activeTab.match(material) && matchesSearch(material, normalizedSearch)
    );
  }, [activeFilter, materials, normalizedSearch]);

  async function handleCopyPrompt(material: MaterialAsset) {
    const result = await copyPrompt(material);
    setCopyFeedback({
      materialId: material.id,
      label: result === "copied" ? "Prompt copied" : "Copy failed",
      tone: result === "copied" ? "success" : "failed"
    });
  }

  return (
    <section className="editor-panel material-library-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">资源面板</span>
          <h3>我的素材</h3>
        </div>
        <span className="badge">{filteredMaterials.length} / {materials.length}</span>
      </div>
      {materials.length === 0 ? (
        <div aria-label="Inspiration presets" className="empty-material-state">
          <div>
            <strong>灵感预设</strong>
            <p className="lead" style={{ fontSize: 13 }}>
              先从轻量氛围开始，生成结果会自动进入这里。
            </p>
          </div>
          <div className="preset-card-grid">
            {inspirationPresets.map((preset) => (
              <article className="preset-card" key={preset.title}>
                <strong>{preset.title}</strong>
                <span>{preset.description}</span>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="material-library-controls">
            <div aria-label="Material filters" className="segmented-control material-filter-tabs">
              {filterTabs.map((tab) => (
                <button
                  aria-label={tab.id === "uploaded" ? "User imports" : tab.id === "video" ? "Videos" : tab.id === "image" ? "Images" : tab.label}
                  aria-pressed={activeFilter === tab.id}
                  key={tab.id}
                  onClick={() => setActiveFilter(tab.id)}
                  type="button"
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="field material-search-field">
              <label htmlFor="material-search">搜索素材</label>
              <input
                aria-label="Search materials"
                id="material-search"
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="标题、标签或提示词"
                value={searchQuery}
              />
            </div>
          </div>
          {filteredMaterials.length === 0 ? (
            <div className="empty-material-state">
              <strong>没有匹配素材</strong>
              <p className="lead" style={{ fontSize: 13 }}>
                换一个标签、标题或提示词关键词。
              </p>
            </div>
          ) : (
            <div className="material-grid">
              {filteredMaterials.map((material) => (
                <article className="material-card" key={material.id}>
                  <button
                    aria-label="Preview material"
                    className="material-preview material-preview-button"
                    data-style={getMaterialStyle(material)}
                    onClick={() => setPreviewMaterial(material)}
                    type="button"
                  >
                    <span className="sr-only">预览 {material.title}</span>
                  </button>
                  <div className="material-meta-row">
                    <span className="badge">{getSourceLabel(material)}</span>
                    <span className="badge">{getMediaLabel(material)}</span>
                    {formatDuration(material.durationMs) ? (
                      <span className="badge">{formatDuration(material.durationMs)}</span>
                    ) : null}
                  </div>
                  <strong>{material.title}</strong>
                  <span>{material.description}</span>
                  {(material.tags?.length ?? 0) > 0 ? (
                    <div className="tag-row">
                      {material.tags.slice(0, 3).map((tag) => (
                        <span className="tag" key={tag}>{tag}</span>
                      ))}
                    </div>
                  ) : null}
                  <div className="material-actions">
                    <button
                      aria-label="Copy prompt"
                      className="button"
                      disabled={!material.sourcePrompt}
                      onClick={() => void handleCopyPrompt(material)}
                      type="button"
                    >
                      复制提示词
                    </button>
                    <AddMaterialButton materialId={material.id} projectId={projectId} />
                  </div>
                  {copyFeedback?.materialId === material.id ? (
                    <span
                      className={`inline-status status-${copyFeedback.tone}`}
                      role="status"
                    >
                      {copyFeedback.label}
                    </span>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </>
      )}
      {previewMaterial ? (
        <div
          aria-label="Material preview"
          className="material-preview-dialog"
          role="dialog"
        >
          <div className="material-preview-dialog-header">
            <div>
              <span className="eyebrow">素材预览</span>
              <h3>{previewMaterial.title}</h3>
            </div>
            <button
              aria-label="Close preview"
              className="button"
              onClick={() => setPreviewMaterial(undefined)}
              type="button"
            >
              关闭
            </button>
          </div>
          <div
            className="material-preview-large"
            data-renderer={getPreviewRenderer(previewMaterial)}
            data-style={getMaterialStyle(previewMaterial)}
          >
            {getPreviewRenderer(previewMaterial) === "image-url" ? (
              <div
                aria-label="图片素材预览"
                className="media-background image-background"
                role="img"
                style={{ backgroundImage: `url(${previewMaterial.url})` }}
              />
            ) : null}
            {getPreviewRenderer(previewMaterial) === "video-url" ? (
              <video
                aria-label="视频素材预览"
                className="media-background"
                controls
                muted
                playsInline
                src={previewMaterial.url}
              />
            ) : null}
          </div>
          {previewMaterial.sourcePrompt ? (
            <p className="material-prompt">{previewMaterial.sourcePrompt}</p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
