"use client";

import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface MaterialImportPanelProps {
  projectId: string;
}

type UploadedKind = "uploaded-video" | "uploaded-image";
type ImportStatus = "idle" | "saving" | "saved" | "failed";

interface SavedMaterialSummary {
  title: string;
  kind: UploadedKind;
  url: string;
}

const statusLabels: Record<ImportStatus, string> = {
  idle: "待导入",
  saving: "保存中",
  saved: "已入库",
  failed: "导入失败"
};

function parseTagList(value: string): string[] {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

async function readErrorMessage(response: Response): Promise<string> {
  const payload = (await response.json().catch(() => undefined)) as
    | { error?: string }
    | undefined;

  return payload?.error ?? "素材导入失败";
}

async function readSavedMaterial(response: Response): Promise<SavedMaterialSummary | undefined> {
  const payload = (await response.json().catch(() => undefined)) as
    | { data?: { material?: Partial<SavedMaterialSummary> } }
    | undefined;
  const material = payload?.data?.material;

  if (!material?.title || !material.kind || !material.url) {
    return undefined;
  }

  return {
    title: material.title,
    kind: material.kind,
    url: material.url
  };
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsedUrl = new URL(value);
    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
  } catch {
    return false;
  }
}

export function MaterialImportPanel({ projectId }: MaterialImportPanelProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState<UploadedKind>("uploaded-video");
  const [title, setTitle] = useState("参考灯带视频");
  const [url, setUrl] = useState("");
  const [tags, setTags] = useState("reference, hangar-lights");
  const [selectedFile, setSelectedFile] = useState<File>();
  const [status, setStatus] = useState<ImportStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string>();
  const [savedMaterial, setSavedMaterial] = useState<SavedMaterialSummary>();

  function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    setSelectedFile(file);
    setErrorMessage(undefined);
    setSavedMaterial(undefined);
    setStatus("idle");

    if (!file) {
      return;
    }

    if (file.type.startsWith("image/")) {
      setKind("uploaded-image");
    }

    if (file.type.startsWith("video/")) {
      setKind("uploaded-video");
    }

    if (!title.trim()) {
      setTitle(file.name);
    }
  }

  function clearSelectedFile() {
    setSelectedFile(undefined);
    setErrorMessage(undefined);
    setSavedMaterial(undefined);
    setStatus("idle");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavedMaterial(undefined);

    if (!selectedFile && !isValidHttpUrl(url.trim())) {
      setStatus("failed");
      setErrorMessage("Enter a valid http or https URL");
      return;
    }

    setStatus("saving");
    setErrorMessage(undefined);

    const response = selectedFile ? await uploadLocalFile() : await saveUrlMaterial();

    if (!response.ok) {
      setStatus("failed");
      setErrorMessage(await readErrorMessage(response));
      return;
    }

    setSavedMaterial(await readSavedMaterial(response));
    setStatus("saved");
    router.refresh();
  }

  async function uploadLocalFile() {
    const formData = new FormData();
    formData.set("projectId", projectId);
    formData.set("title", title);
    formData.set("tags", tags);
    formData.set("file", selectedFile as File);

    return fetch("/api/assets/upload", {
      method: "POST",
      body: formData
    });
  }

  async function saveUrlMaterial() {
    const materialUrl = url.trim();

    return fetch("/api/materials", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        projectId,
        kind,
        title,
        description: kind === "uploaded-video" ? "用户导入的视频素材" : "用户导入的图片素材",
        url: materialUrl,
        thumbnailUrl: materialUrl,
        tags: parseTagList(tags)
      })
    });
  }

  return (
    <section className="editor-panel material-import-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">上传基础</span>
          <h3>导入素材</h3>
        </div>
        <span
          aria-live="polite"
          className={`status-pill status-${status}`}
          role="status"
        >
          {statusLabels[status]}
        </span>
      </div>
      <form className="form-grid" onSubmit={submit}>
        <div className="field">
          <label htmlFor="material-kind">素材类型</label>
          <select
            id="material-kind"
            onChange={(event) => setKind(event.target.value as UploadedKind)}
            value={kind}
          >
            <option value="uploaded-video">视频素材</option>
            <option value="uploaded-image">图片素材</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="material-title">素材名称</label>
          <input id="material-title" onChange={(event) => setTitle(event.target.value)} value={title} />
        </div>
        <div className="field">
          <label htmlFor="material-file">本地文件</label>
          <input
            accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"
            aria-describedby="material-file-helper"
            aria-label="Local file"
            id="material-file"
            onChange={selectFile}
            ref={fileInputRef}
            type="file"
          />
          <p className="field-helper" id="material-file-helper">
            PNG, JPG, WebP, MP4 or WebM
          </p>
        </div>
        {selectedFile ? (
          <div className="selected-file-summary" aria-label="Selected file">
            <strong>{selectedFile.name}</strong>
            <span>{formatFileSize(selectedFile.size)}</span>
            <button
              aria-label="Clear selected file"
              className="button compact-button"
              onClick={clearSelectedFile}
              type="button"
            >
              清除
            </button>
          </div>
        ) : null}
        <div className="field">
          <label htmlFor="material-url">素材 URL</label>
          <input
            aria-label="Material URL"
            disabled={Boolean(selectedFile)}
            id="material-url"
            onChange={(event) => setUrl(event.target.value)}
            value={url}
          />
        </div>
        <div className="field">
          <label htmlFor="material-tags">标签</label>
          <input id="material-tags" onChange={(event) => setTags(event.target.value)} value={tags} />
        </div>
        {status === "saved" ? (
          <p className="inline-status status-success" role="status">
            Saved to material library
          </p>
        ) : null}
        {savedMaterial ? (
          <div aria-label="Imported material summary" className="import-result-card">
            <strong>Imported material saved</strong>
            <span>{savedMaterial.title}</span>
            <span>{savedMaterial.kind}</span>
          </div>
        ) : null}
        {errorMessage ? <p className="field-error">{errorMessage}</p> : null}
        <button
          aria-label={status === "saving" ? "Saving material" : "Save material"}
          className="button"
          disabled={status === "saving"}
          type="submit"
        >
          {status === "saving" ? "保存中" : "保存到素材库"}
        </button>
      </form>
    </section>
  );
}
