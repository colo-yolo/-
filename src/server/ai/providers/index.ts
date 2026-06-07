import { createSeedanceVideoProvider } from "./seedance-video";
import { createStubAtmosphereProvider, createStubTextProvider } from "./stub";
import { createOpenAiCompatibleTextProvider } from "./openai-compatible";
import type { AiProviderEnv, AtmosphereVideoProvider, TextGenerationProvider } from "./types";

export function resolveAtmosphereVideoProvider(
  env: AiProviderEnv = process.env as AiProviderEnv
): AtmosphereVideoProvider {
  if (
    env.AI_PROVIDER_MODE === "live" &&
    env.SEEDANCE_BASE_URL?.trim() &&
    env.SEEDANCE_API_KEY?.trim()
  ) {
    return createSeedanceVideoProvider({
      baseUrl: env.SEEDANCE_BASE_URL,
      apiKey: env.SEEDANCE_API_KEY
    });
  }

  return createStubAtmosphereProvider();
}

export function resolveTextGenerationProvider(
  env: AiProviderEnv = process.env as AiProviderEnv
): TextGenerationProvider {
  if (
    env.AI_PROVIDER_MODE === "live" &&
    env.W4_AI_BASE_URL?.trim() &&
    env.W4_AI_API_KEY?.trim()
  ) {
    return createOpenAiCompatibleTextProvider({
      id: "w4-gateway",
      displayName: "W4 AI gateway",
      baseUrl: env.W4_AI_BASE_URL,
      apiKey: env.W4_AI_API_KEY,
      model: env.W4_AI_MODEL?.trim() || "default"
    });
  }

  return createStubTextProvider();
}
