import { afterEach, describe, expect, it, vi } from "vitest";
import { createSeedanceVideoProvider } from "./seedance-video";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Seedance video provider", () => {
  it("polls an external Seedance generation job", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          id: "external-job-1",
          status: "running",
          progress: 48
        }),
        { status: 200 }
      )
    );
    const provider = createSeedanceVideoProvider({
      baseUrl: "https://seedance.example.test/v1",
      apiKey: "test-key"
    });

    if (!provider.pollAtmosphereVideo) {
      throw new Error("Seedance provider should expose polling");
    }

    const result = await provider.pollAtmosphereVideo("external-job-1");

    expect(fetchMock).toHaveBeenCalledWith(
      "https://seedance.example.test/v1/video/generations/external-job-1",
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          Authorization: "Bearer test-key"
        })
      })
    );
    expect(result).toMatchObject({
      provider: "seedance-video",
      providerJobId: "external-job-1",
      status: "running",
      providerStatus: "running",
      progress: 48
    });
  });

  it("cancels an external Seedance generation job", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ id: "external-job-1", status: "cancelled" }), {
        status: 200
      })
    );
    const provider = createSeedanceVideoProvider({
      baseUrl: "https://seedance.example.test/v1",
      apiKey: "test-key"
    });

    if (!provider.cancelAtmosphereVideo) {
      throw new Error("Seedance provider should expose cancellation");
    }

    const result = await provider.cancelAtmosphereVideo("external-job-1");

    expect(fetchMock).toHaveBeenCalledWith(
      "https://seedance.example.test/v1/video/generations/external-job-1",
      expect.objectContaining({
        method: "DELETE",
        headers: expect.objectContaining({
          Authorization: "Bearer test-key"
        })
      })
    );
    expect(result).toMatchObject({
      provider: "seedance-video",
      providerJobId: "external-job-1",
      status: "failed",
      progress: 0,
      errorMessage: "Seedance job cancelled"
    });
  });
});
