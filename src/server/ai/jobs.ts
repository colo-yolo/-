import { randomUUID } from "node:crypto";
import { join } from "node:path";
import type { AiGenerationJob } from "@/lib/types";
import { JsonFileStore } from "../storage";
import type { MaterialStore } from "../material-store";
import type { AtmosphereVideoProvider } from "./providers/types";

interface CreateAtmosphereJobInput {
  projectId?: string;
  prompt: string;
  templateId?: string;
  durationMs: number;
}

interface UpdateExternalJobStatusInput {
  provider: AiGenerationJob["provider"];
  externalJobId: string;
  providerStatus?: string;
  status: AiGenerationJob["status"];
  progress: number;
  errorMessage?: string;
  outputAssetId?: string;
  outputCandidates?: AiGenerationJob["outputCandidates"];
}

function createIdempotencyKey(userId: string, input: CreateAtmosphereJobInput): string {
  return [
    userId,
    input.projectId ?? "global",
    "atmosphere-video",
    input.templateId ?? "free",
    input.prompt.trim()
  ].join(":");
}

function normalizeTags(tags: (string | undefined)[]): string[] {
  return Array.from(new Set(tags.filter((tag): tag is string => Boolean(tag?.trim()))));
}

export class AiGenerationJobStore {
  constructor(private readonly store: JsonFileStore<AiGenerationJob[]>) {}

  static createForDirectory(directory: string): AiGenerationJobStore {
    return new AiGenerationJobStore(
      new JsonFileStore<AiGenerationJob[]>(join(directory, "ai-jobs.json"), [])
    );
  }

  async createAtmosphereVideoJob(
    userId: string,
    input: CreateAtmosphereJobInput,
    provider: AtmosphereVideoProvider,
    materials: MaterialStore
  ): Promise<AiGenerationJob> {
    const now = new Date().toISOString();
    const job: AiGenerationJob = {
      id: randomUUID(),
      userId,
      projectId: input.projectId,
      kind: "atmosphere-video",
      provider: provider.id,
      providerMode: provider.mode,
      status: "queued",
      prompt: input.prompt,
      progress: 0,
      retryCount: 0,
      idempotencyKey: createIdempotencyKey(userId, input),
      inputSnapshotJson: {
        projectId: input.projectId,
        prompt: input.prompt,
        templateId: input.templateId,
        durationMs: input.durationMs
      },
      paramsJson: {
        templateId: input.templateId,
        durationMs: input.durationMs
      },
      createdAt: now,
      updatedAt: now
    };

    await this.store.update((jobs) => [job, ...jobs]);
    await this.updateJob(userId, job.id, { status: "running", progress: 10 });

    const result = await provider.createAtmosphereVideo({
      userId,
      projectId: input.projectId,
      prompt: input.prompt,
      templateId: input.templateId,
      durationMs: input.durationMs
    });

    if (result.status === "completed") {
      const material = await materials.createGeneratedMaterial(userId, {
        projectId: input.projectId,
        kind: result.asset.kind,
        title: result.asset.title,
        description: result.asset.description,
        url: result.asset.url,
        thumbnailUrl: result.asset.thumbnailUrl,
        durationMs: result.asset.durationMs,
        width: result.asset.width,
        height: result.asset.height,
        originJobId: job.id,
        sourcePrompt: input.prompt,
        tags: normalizeTags([
          ...(result.asset.tags ?? []),
          result.asset.metadataJson.style as string | undefined,
          result.asset.metadataJson.templateId as string | undefined
        ]),
        metadataJson: {
          ...result.asset.metadataJson,
          provider: result.provider,
          providerJobId: result.providerJobId
        }
      });

      return this.updateJob(userId, job.id, {
        status: "completed",
        progress: 100,
        outputAssetId: material.id,
        externalJobId: result.providerJobId,
        outputCandidates: [
          {
            materialId: material.id,
            kind: material.kind,
            source: material.source,
            title: material.title,
            url: material.url,
            thumbnailUrl: material.thumbnailUrl,
            durationMs: material.durationMs,
            tags: material.tags
          }
        ]
      });
    }

    return this.updateJob(userId, job.id, {
      status: result.status,
      progress: result.progress,
      externalJobId: result.providerJobId,
      errorMessage: result.errorMessage
    });
  }

  async getJob(userId: string, jobId: string): Promise<AiGenerationJob | undefined> {
    const jobs = await this.store.read();
    return jobs.find((job) => job.userId === userId && job.id === jobId);
  }

  async listJobs(userId: string): Promise<AiGenerationJob[]> {
    const jobs = await this.store.read();
    return jobs
      .filter((job) => job.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async updateExternalJobStatus(
    userId: string,
    input: UpdateExternalJobStatusInput
  ): Promise<AiGenerationJob> {
    let updated: AiGenerationJob | undefined;

    await this.store.update((jobs) =>
      jobs.map((job) => {
        if (
          job.userId !== userId ||
          job.provider !== input.provider ||
          job.externalJobId !== input.externalJobId
        ) {
          return job;
        }

        updated = {
          ...job,
          status: input.status,
          providerStatus: input.providerStatus ?? job.providerStatus,
          progress: input.progress,
          errorMessage: input.errorMessage,
          outputAssetId: input.outputAssetId ?? job.outputAssetId,
          outputCandidates: input.outputCandidates ?? job.outputCandidates,
          lastPolledAt: new Date().toISOString(),
          retryCount: input.status === "failed" ? (job.retryCount ?? 0) + 1 : job.retryCount ?? 0,
          updatedAt: new Date().toISOString()
        };
        return updated;
      })
    );

    if (!updated) {
      throw new Error("AI job not found");
    }

    return updated;
  }

  private async updateJob(
    userId: string,
    jobId: string,
    patch: Partial<AiGenerationJob>
  ): Promise<AiGenerationJob> {
    let updated: AiGenerationJob | undefined;
    await this.store.update((jobs) =>
      jobs.map((job) => {
        if (job.userId !== userId || job.id !== jobId) {
          return job;
        }

        updated = {
          ...job,
          ...patch,
          updatedAt: new Date().toISOString()
        };
        return updated;
      })
    );

    if (!updated) {
      throw new Error("AI job not found");
    }

    return updated;
  }
}

export const aiGenerationJobStore = AiGenerationJobStore.createForDirectory(
  process.env.HOLO_DATA_DIR ?? join(process.cwd(), ".holo-data")
);
