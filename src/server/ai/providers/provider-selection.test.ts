import { describe, expect, it } from "vitest";
import { resolveAtmosphereVideoProvider } from "./index";
import { createStubAtmosphereProvider } from "./stub";

describe("atmosphere provider selection", () => {
  it("falls back to the stub provider when live mode lacks Seedance credentials", () => {
    const provider = resolveAtmosphereVideoProvider({
      AI_PROVIDER_MODE: "live",
      SEEDANCE_BASE_URL: "",
      SEEDANCE_API_KEY: ""
    });

    expect(provider.id).toBe("stub");
  });

  it("uses the Seedance provider when live mode has a base URL and API key", () => {
    const provider = resolveAtmosphereVideoProvider({
      AI_PROVIDER_MODE: "live",
      SEEDANCE_BASE_URL: "https://seedance.example.test/v1",
      SEEDANCE_API_KEY: "test-key"
    });

    expect(provider.id).toBe("seedance-video");
  });
});

describe("stub atmosphere provider", () => {
  it("exposes capability metadata for the media generation UI", () => {
    const provider = createStubAtmosphereProvider();

    expect(provider.mode).toBe("stub");
    expect(provider.capabilities).toContain("atmosphere-video");
    expect(provider.displayName).toBe("Stub atmosphere provider");
  });

  it("returns a completed generated-video descriptor that the browser can preview", async () => {
    const provider = createStubAtmosphereProvider();

    const result = await provider.createAtmosphereVideo({
      prompt: "蓝色粒子光场和柔和机库灯带",
      projectId: "project-1",
      userId: "user-1",
      durationMs: 8000,
      templateId: "particle-field"
    });

    expect(result.status).toBe("completed");
    expect(result.provider).toBe("stub");
    expect(result.asset.kind).toBe("generated-video");
    expect(result.asset.url).toMatch(/^stub:\/\/atmosphere\//);
    expect(result.asset.metadataJson).toMatchObject({
      previewRenderer: "pixi-atmosphere",
      fallbackRenderer: "css-atmosphere",
      templateId: "particle-field",
      durationMs: 8000
    });
  });
});
