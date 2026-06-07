import { aiGenerationJobStore } from "@/server/ai/jobs";
import { resolveAtmosphereVideoProvider } from "@/server/ai/providers";
import { getCurrentUser, jsonError, jsonOk } from "@/server/http";
import { materialStore } from "@/server/material-store";

interface AtmosphereRequestBody {
  projectId?: string;
  prompt?: string;
  templateId?: string;
  durationMs?: number;
}

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const body = (await request.json()) as AtmosphereRequestBody;
  const prompt = body.prompt?.trim();

  if (!prompt) {
    return jsonError("Prompt is required", 400);
  }

  const job = await aiGenerationJobStore.createAtmosphereVideoJob(
    user.id,
    {
      projectId: body.projectId,
      prompt,
      templateId: body.templateId,
      durationMs: body.durationMs ?? 8000
    },
    resolveAtmosphereVideoProvider(),
    materialStore
  );

  return jsonOk({ job }, 201);
}
