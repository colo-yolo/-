"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { AiGenerationJob } from "@/lib/types";

interface AtmosphereCreatorPanelProps {
  projectId: string;
  pollIntervalMs?: number;
}

const templateOptions = [
  {
    id: "particle-field",
    label: "低速星云",
    prompt: "低速蓝绿色星云，细小粒子漂浮，适合黑底全息展示"
  },
  {
    id: "bright-hangar",
    label: "机库冷光",
    prompt: "冷白机库灯带缓慢扫过，背景保持干净，模型主体不被遮挡"
  },
  {
    id: "combat-hud",
    label: "轻 HUD 网格",
    prompt: "轻量 HUD 网格和弱扫描线，节奏克制，适合展示柜背景"
  }
];

type PanelStatus = "idle" | AiGenerationJob["status"];

const statusLabels: Record<PanelStatus, string> = {
  idle: "准备创作",
  queued: "排队中",
  running: "生成中",
  completed: "已保存",
  failed: "失败"
};

function isActiveStatus(status: PanelStatus): boolean {
  return status === "queued" || status === "running";
}

function getProgressMessage(status: PanelStatus, materialId?: string): string | undefined {
  if (isActiveStatus(status)) {
    return "Generating atmosphere";
  }

  if (status === "completed" && materialId) {
    return "Atmosphere saved to material library";
  }

  if (status === "failed") {
    return "Generation failed";
  }

  return undefined;
}

function getOutputMaterialId(job: Pick<AiGenerationJob, "outputAssetId" | "outputCandidates">) {
  return job.outputAssetId ?? job.outputCandidates?.find((candidate) => candidate.materialId)?.materialId;
}

async function readPayload(response: Response): Promise<{
  data?: { job?: AiGenerationJob };
  error?: string;
}> {
  return response.json().catch(() => ({}));
}

export function AtmosphereCreatorPanel({
  projectId,
  pollIntervalMs = 2000
}: AtmosphereCreatorPanelProps) {
  const router = useRouter();
  const [prompt, setPrompt] = useState(templateOptions[0]?.prompt ?? "");
  const [templateId, setTemplateId] = useState(templateOptions[0]?.id ?? "particle-field");
  const [status, setStatus] = useState<PanelStatus>("idle");
  const [jobId, setJobId] = useState<string>();
  const [currentJob, setCurrentJob] = useState<AiGenerationJob>();
  const [progress, setProgress] = useState(0);
  const [materialId, setMaterialId] = useState<string>();
  const [errorMessage, setErrorMessage] = useState<string>();
  const pollTimerRef = useRef<number | undefined>(undefined);
  const progressMessage = getProgressMessage(status, materialId);

  function clearPollTimer() {
    if (pollTimerRef.current !== undefined) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = undefined;
    }
  }

  function schedulePoll(currentJobId: string) {
    if (pollTimerRef.current !== undefined) {
      return;
    }

    pollTimerRef.current = window.setInterval(() => {
      void pollJob(currentJobId);
    }, pollIntervalMs);
  }

  function applyJob(job: AiGenerationJob) {
    setCurrentJob(job);
    setJobId(job.id);
    setStatus(job.status);
    setProgress(Math.round(job.progress ?? 0));
    setErrorMessage(job.errorMessage);

    if (isActiveStatus(job.status)) {
      schedulePoll(job.id);
    } else {
      clearPollTimer();
    }

    const outputMaterialId = getOutputMaterialId(job);
    if (job.status === "completed" && outputMaterialId) {
      setMaterialId(outputMaterialId);
      router.refresh();
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("running");
    setProgress(0);
    setJobId(undefined);
    setCurrentJob(undefined);
    setMaterialId(undefined);
    setErrorMessage(undefined);
    clearPollTimer();

    const response = await fetch("/api/ai/atmosphere-video", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        projectId,
        prompt,
        templateId,
        durationMs: 8000
      })
    });
    const payload = await readPayload(response);

    if (!response.ok || !payload.data?.job) {
      setStatus("failed");
      setErrorMessage(payload.error ?? "氛围生成任务创建失败");
      return;
    }

    applyJob(payload.data.job);
  }

  async function pollJob(currentJobId: string) {
    const response = await fetch(`/api/ai/jobs/${currentJobId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ action: "poll" })
    });
    const payload = await readPayload(response);

    if (!response.ok || !payload.data?.job) {
      setStatus("failed");
      setErrorMessage(payload.error ?? "氛围生成轮询失败");
      return;
    }

    applyJob(payload.data.job);
  }

  async function cancelJob() {
    if (!jobId) {
      return;
    }

    clearPollTimer();
    const response = await fetch(`/api/ai/jobs/${jobId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ action: "cancel" })
    });
    const payload = await readPayload(response);

    if (!response.ok || !payload.data?.job) {
      setStatus("failed");
      setErrorMessage(payload.error ?? "取消任务失败");
      return;
    }

    applyJob(payload.data.job);
  }

  async function addGeneratedMaterial() {
    if (!materialId) {
      return;
    }

    await fetch(`/api/projects/${projectId}/layers/from-material`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ materialId })
    });
    router.refresh();
  }

  useEffect(() => {
    return () => {
      clearPollTimer();
    };
  }, []);

  return (
    <section className="editor-panel atmosphere-creator">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">W7</span>
          <h3>AI 氛围创作</h3>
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
        <div className="preset-chips" aria-label="氛围预设">
          {templateOptions.map((option) => (
            <button
              aria-pressed={templateId === option.id}
              className="preset-chip"
              key={option.id}
              onClick={() => {
                setTemplateId(option.id);
                setPrompt(option.prompt);
              }}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="field">
          <label htmlFor="atmosphere-prompt">描述氛围</label>
          <input
            id="atmosphere-prompt"
            onChange={(event) => setPrompt(event.target.value)}
            value={prompt}
          />
        </div>
        {status !== "idle" ? <span className="progress-label">{progress}%</span> : null}
        {progressMessage ? (
          <p className={`inline-status status-${status}`} role="status">
            {progressMessage}
          </p>
        ) : null}
        {errorMessage ? <p className="field-error">{errorMessage}</p> : null}
        <div className="button-row">
          <button
            aria-label={status === "failed" ? "Retry atmosphere generation" : "Generate atmosphere background"}
            className="button primary"
            disabled={isActiveStatus(status)}
            type="submit"
          >
            生成氛围背景
          </button>
          {jobId && isActiveStatus(status) ? (
            <button
              aria-label="Cancel generation"
              className="button"
              onClick={() => void cancelJob()}
              type="button"
            >
              取消
            </button>
          ) : null}
        </div>
      </form>
      {currentJob ? (
        <div aria-label="AI job details" className="job-detail-panel">
          <strong>Job details</strong>
          <dl>
            <div>
              <dt>Job</dt>
              <dd>{currentJob.id}</dd>
            </div>
            <div>
              <dt>Provider</dt>
              <dd>{currentJob.provider} / {currentJob.providerMode ?? "unknown"}</dd>
            </div>
            {currentJob.externalJobId ? (
              <div>
                <dt>External</dt>
                <dd>{currentJob.externalJobId}</dd>
              </div>
            ) : null}
            {currentJob.providerStatus ? (
              <div>
                <dt>Provider status</dt>
                <dd>{currentJob.providerStatus}</dd>
              </div>
            ) : null}
            <div>
              <dt>Retries</dt>
              <dd>Retry count {currentJob.retryCount ?? 0}</dd>
            </div>
          </dl>
        </div>
      ) : null}
      {materialId ? (
        <div className="result-card">
          <span>已生成并保存到我的素材</span>
          <button
            aria-label="Add generated material to current project"
            className="button"
            onClick={addGeneratedMaterial}
            type="button"
          >
            加到当前项目
          </button>
        </div>
      ) : null}
    </section>
  );
}
