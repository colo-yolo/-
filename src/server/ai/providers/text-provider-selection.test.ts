import { afterEach, describe, expect, it, vi } from "vitest";
import { createOpenAiCompatibleTextProvider } from "./openai-compatible";
import { resolveTextGenerationProvider } from "./index";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("text generation provider selection", () => {
  it("falls back to a stub text provider when W4 gateway credentials are missing", async () => {
    const provider = resolveTextGenerationProvider({
      AI_PROVIDER_MODE: "live",
      W4_AI_BASE_URL: "",
      W4_AI_API_KEY: ""
    });

    expect(provider.id).toBe("stub");
    expect(provider.capabilities).toContain("llm");

    const result = await provider.generateText({
      systemPrompt: "你是创作助手",
      userPrompt: "给出一个氛围提示词"
    });

    expect(result.provider).toBe("stub");
    expect(result.text).toContain("氛围");
  });

  it("uses the W4 gateway when live mode has OpenAI-compatible credentials", () => {
    const provider = resolveTextGenerationProvider({
      AI_PROVIDER_MODE: "live",
      W4_AI_BASE_URL: "https://w4.example.test/v1",
      W4_AI_API_KEY: "test-key",
      W4_AI_MODEL: "creator-model"
    });

    expect(provider.id).toBe("w4-gateway");
    expect(provider.mode).toBe("live");
  });

  it("maps text requests to OpenAI-compatible chat completions", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          id: "chatcmpl-test",
          choices: [{ message: { content: "冷白机库灯带缓慢扫过" } }]
        }),
        { status: 200 }
      )
    );
    const provider = createOpenAiCompatibleTextProvider({
      id: "w4-gateway",
      displayName: "W4 AI gateway",
      baseUrl: "https://w4.example.test/v1",
      apiKey: "test-key",
      model: "creator-model"
    });

    const result = await provider.generateText({
      systemPrompt: "你是全息展示柜创作助手",
      userPrompt: "生成氛围提示词",
      jsonMode: false
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "https://w4.example.test/v1/chat/completions",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer test-key",
          "Content-Type": "application/json"
        })
      })
    );
    expect(result).toMatchObject({
      provider: "w4-gateway",
      providerJobId: "chatcmpl-test",
      text: "冷白机库灯带缓慢扫过"
    });
  });
});
