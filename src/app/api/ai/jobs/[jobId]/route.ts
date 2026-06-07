import { aiGenerationJobStore } from "@/server/ai/jobs";
import { resolveAtmosphereVideoProvider } from "@/server/ai/providers";
import { getCurrentUser, jsonError, jsonOk } from "@/server/http";

interface AiJobRouteProps {
  params: Promise<{
    jobId: string;
  }>;
}

export async function GET(_request: Request, { params }: AiJobRouteProps) {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { jobId } = await params;
  const job = await aiGenerationJobStore.getJob(user.id, jobId);

  if (!job) {
    return jsonError("AI job not found", 404);
  }

  return jsonOk({ job });
}

export async function POST(request: Request, { params }: AiJobRouteProps) {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { jobId } = await params;
  const job = await aiGenerationJobStore.getJob(user.id, jobId);

  if (!job) {
    return jsonError("AI job not found", 404);
  }

  if (!job.externalJobId) {
    return jsonError("AI job does not have an external provider id", 400);
  }

  const body = (await request.json()) as { action?: string };
  const provider = resolveAtmosphereVideoProvider();
  const operation =
    body.action === "cancel" ? provider.cancelAtmosphereVideo : provider.pollAtmosphereVideo;

  if (!operation || provider.id !== job.provider) {
    return jsonError("Provider operation is not available for this job", 400);
  }

  const providerUpdate = await operation(job.externalJobId);
  const updatedJob = await aiGenerationJobStore.updateExternalJobStatus(user.id, {
    provider: providerUpdate.provider,
    externalJobId: providerUpdate.providerJobId,
    providerStatus: providerUpdate.providerStatus,
    status: providerUpdate.status,
    progress: providerUpdate.progress,
    errorMessage: providerUpdate.errorMessage
  });

  return jsonOk({ job: updatedJob });
}
