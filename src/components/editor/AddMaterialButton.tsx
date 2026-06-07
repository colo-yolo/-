"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface AddMaterialButtonProps {
  projectId: string;
  materialId: string;
}

type AddStatus = "idle" | "adding" | "added" | "failed";

const ariaLabels: Record<AddStatus, string> = {
  idle: "Add to background",
  adding: "Adding to background",
  added: "Added to background",
  failed: "Retry add to background"
};

const buttonLabels: Record<AddStatus, string> = {
  idle: "添加到背景",
  adding: "添加中",
  added: "已添加",
  failed: "重试添加"
};

async function readErrorMessage(response: Response): Promise<string> {
  const payload = (await response.json().catch(() => undefined)) as
    | { error?: string }
    | undefined;

  return payload?.error ?? "添加素材失败";
}

export function AddMaterialButton({ projectId, materialId }: AddMaterialButtonProps) {
  const router = useRouter();
  const [status, setStatus] = useState<AddStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string>();

  async function addMaterial() {
    setStatus("adding");
    setErrorMessage(undefined);

    const response = await fetch(`/api/projects/${projectId}/layers/from-material`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ materialId })
    });

    if (!response.ok) {
      setStatus("failed");
      setErrorMessage(await readErrorMessage(response));
      return;
    }

    setStatus("added");
    router.refresh();
  }

  return (
    <div className="inline-action-stack">
      <button
        aria-label={ariaLabels[status]}
        className="button"
        disabled={status === "adding"}
        onClick={addMaterial}
        type="button"
      >
        {buttonLabels[status]}
      </button>
      {errorMessage ? <p className="field-error">{errorMessage}</p> : null}
    </div>
  );
}
