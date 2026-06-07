import type { AiProviderId, TextGenerationProvider, TextGenerationResult } from "./types";

interface OpenAiCompatibleTextProviderConfig {
  id: Extract<AiProviderId, "w4-gateway">;
  displayName: string;
  baseUrl: string;
  apiKey: string;
  model: string;
}

interface ChatCompletionResponse {
  id?: string;
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

export function createOpenAiCompatibleTextProvider(
  config: OpenAiCompatibleTextProviderConfig
): TextGenerationProvider {
  return {
    id: config.id,
    mode: "live",
    displayName: config.displayName,
    capabilities: ["llm"],
    async generateText(input): Promise<TextGenerationResult> {
      const response = await fetch(`${config.baseUrl.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: config.model,
          messages: [
            { role: "system", content: input.systemPrompt },
            { role: "user", content: input.userPrompt }
          ],
          response_format: input.jsonMode ? { type: "json_object" } : undefined
        })
      });

      if (!response.ok) {
        return {
          provider: config.id,
          text: `OpenAI-compatible request failed with ${response.status}`
        };
      }

      const data = (await response.json()) as ChatCompletionResponse;

      return {
        provider: config.id,
        providerJobId: data.id,
        text: data.choices?.[0]?.message?.content ?? "",
        rawJson: data
      };
    }
  };
}
