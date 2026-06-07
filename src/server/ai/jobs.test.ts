import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createStubAtmosphereProvider } from "./providers/stub";
import { AiGenerationJobStore } from "./jobs";
import { MaterialStore } from "../material-store";
import type { AtmosphereVideoProvider } from "./providers/types";

let tempDir: string;
let jobStore: AiGenerationJobStore;
let materialStore: MaterialStore;

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), "holo-ai-jobs-"));
  jobStore = AiGenerationJobStore.createForDirectory(tempDir);
  materialStore = MaterialStore.createForDirectory(tempDir);
});

afterEach(async () => {
  await rm(tempDir, { recursive: true, force: true });
});

describe("AiGenerationJobStore", () => {
  it("runs a stub atmosphere job to completion and writes the result to user materials", async () => {
    const job = await jobStore.createAtmosphereVideoJob(
      "user-1",
      {
        projectId: "project-1",
        prompt: "蓝色粒子光场和柔和机库灯带",
        templateId: "particle-field",
        durationMs: 8000
      },
      createStubAtmosphereProvider(),
      materialStore
    );

    expect(job.status).toBe("completed");
    expect(job.progress).toBe(100);
    expect(job.outputAssetId).toBeTruthy();
    expect(job.providerMode).toBe("stub");
    expect(job.inputSnapshotJson).toMatchObject({
      templateId: "particle-field",
      durationMs: 8000
    });
    expect(job.outputCandidates).toHaveLength(1);
    expect(job.outputCandidates?.[0]).toMatchObject({
      kind: "generated-video",
      source: "user-generated"
    });
    expect(job.idempotencyKey).toContain("user-1:project-1:atmosphere-video");

    const materials = await materialStore.listUserMaterials("user-1");
    expect(materials).toHaveLength(1);
    expect(materials[0]?.id).toBe(job.outputAssetId);
    expect(materials[0]?.originJobId).toBe(job.id);
    expect(materials[0]?.sourcePrompt).toBe("蓝色粒子光场和柔和机库灯带");
    expect(materials[0]?.tags).toContain("particle-field");
  });

  it("returns only jobs owned by the requested user", async () => {
    await jobStore.createAtmosphereVideoJob(
      "user-1",
      { prompt: "蓝色粒子", durationMs: 8000 },
      createStubAtmosphereProvider(),
      materialStore
    );
    const otherJob = await jobStore.createAtmosphereVideoJob(
      "user-2",
      { prompt: "柔和机库", durationMs: 8000 },
      createStubAtmosphereProvider(),
      materialStore
    );

    await expect(jobStore.getJob("user-1", otherJob.id)).resolves.toBeUndefined();
  });

  it("updates an owned live job by provider and external job id", async () => {
    const provider = createPendingProvider("external-job-1");
    const job = await jobStore.createAtmosphereVideoJob(
      "user-1",
      { prompt: "blue particle hangar", durationMs: 8000 },
      provider,
      materialStore
    );

    expect(job.status).toBe("running");
    expect(job.externalJobId).toBe("external-job-1");

    const updated = await jobStore.updateExternalJobStatus("user-1", {
      provider: "seedance-video",
      externalJobId: "external-job-1",
      status: "completed",
      progress: 100
    });

    expect(updated).toMatchObject({
      id: job.id,
      status: "completed",
      progress: 100,
      externalJobId: "external-job-1"
    });
  });

  it("tracks external provider status, poll time, and retry count for live jobs", async () => {
    const provider = createPendingProvider("external-job-3");
    const job = await jobStore.createAtmosphereVideoJob(
      "user-1",
      { prompt: "blue particle hangar", durationMs: 8000 },
      provider,
      materialStore
    );

    const running = await jobStore.updateExternalJobStatus("user-1", {
      provider: "seedance-video",
      externalJobId: "external-job-3",
      status: "running",
      providerStatus: "processing",
      progress: 64
    });

    expect(running).toMatchObject({
      id: job.id,
      status: "running",
      providerStatus: "processing",
      progress: 64,
      retryCount: 0
    });
    expect(running.lastPolledAt).toBeTruthy();

    const failed = await jobStore.updateExternalJobStatus("user-1", {
      provider: "seedance-video",
      externalJobId: "external-job-3",
      status: "failed",
      providerStatus: "rate_limited",
      progress: 64,
      errorMessage: "Seedance poll failed with 429"
    });

    expect(failed).toMatchObject({
      retryCount: 1,
      providerStatus: "rate_limited",
      errorMessage: "Seedance poll failed with 429"
    });
  });

  it("does not update another user's external job", async () => {
    const provider = createPendingProvider("external-job-2");
    await jobStore.createAtmosphereVideoJob(
      "user-1",
      { prompt: "blue particle hangar", durationMs: 8000 },
      provider,
      materialStore
    );

    await expect(
      jobStore.updateExternalJobStatus("user-2", {
        provider: "seedance-video",
        externalJobId: "external-job-2",
        status: "completed",
        progress: 100
      })
    ).rejects.toThrow("AI job not found");
  });
});

function createPendingProvider(externalJobId: string): AtmosphereVideoProvider {
  return {
    id: "seedance-video",
    mode: "live",
    displayName: "Seedance test provider",
    capabilities: ["atmosphere-video", "image-to-video"],
    async createAtmosphereVideo() {
      return {
        provider: "seedance-video",
        providerJobId: externalJobId,
        status: "running",
        progress: 25,
        asset: {
          kind: "generated-video",
          title: "Pending live job",
          description: "pending",
          url: "",
          thumbnailUrl: "",
          durationMs: 8000,
          metadataJson: {
            previewRenderer: "pixi-atmosphere"
          }
        }
      };
    }
  };
}
