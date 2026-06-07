// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AtmosphereCreatorPanel } from "./AtmosphereCreatorPanel";

const router = vi.hoisted(() => ({
  refresh: vi.fn()
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: router.refresh
  })
}));

beforeEach(() => {
  router.refresh.mockReset();
  vi.useRealTimers();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

async function flushReactWork() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  });
}

describe("AtmosphereCreatorPanel", () => {
  it("renders the browser AI atmosphere generation entry", () => {
    render(<AtmosphereCreatorPanel projectId="project-1" />);

    expect(screen.getByText("AI 氛围创作")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Generate atmosphere background" })).toBeTruthy();
  });

  it("shows creator-friendly atmosphere preset chips", () => {
    render(<AtmosphereCreatorPanel projectId="project-1" />);

    expect(screen.getByRole("button", { name: "低速星云" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "机库冷光" })).toBeTruthy();
    expect(screen.getByText("准备创作")).toBeTruthy();
  });

  it("polls a running atmosphere job until it completes", async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            data: {
              job: {
                id: "job-1",
                status: "running",
                progress: 25
              }
            }
          }),
          { status: 201 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            data: {
              job: {
                id: "job-1",
                status: "running",
                progress: 64
              }
            }
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            data: {
              job: {
                id: "job-1",
                status: "completed",
                progress: 100,
                outputAssetId: "material-1"
              }
            }
          }),
          { status: 200 }
        )
      );
    vi.stubGlobal("fetch", fetchMock);

    render(<AtmosphereCreatorPanel projectId="project-1" pollIntervalMs={50} />);
    fireEvent.click(screen.getByRole("button", { name: "Generate atmosphere background" }));
    await flushReactWork();

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/ai/atmosphere-video",
      expect.objectContaining({ method: "POST" })
    );
    expect(screen.getByText("Generating atmosphere")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Cancel generation" })).toBeTruthy();

    await act(async () => {
      vi.advanceTimersByTime(50);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(screen.getByText("64%")).toBeTruthy();

    await act(async () => {
      vi.advanceTimersByTime(50);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(screen.getByText("100%")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add generated material to current project" })).toBeTruthy();
    expect(router.refresh).toHaveBeenCalledTimes(1);
  });

  it("shows provider job details for active external jobs", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            ok: true,
            data: {
              job: {
                id: "job-live-1",
                provider: "seedance-video",
                providerMode: "live",
                externalJobId: "external-live-1",
                providerStatus: "processing",
                lastPolledAt: "2026-06-07T10:12:00.000Z",
                retryCount: 2,
                status: "running",
                progress: 42
              }
            }
          }),
          { status: 201 }
        )
      )
    );

    render(<AtmosphereCreatorPanel projectId="project-1" />);
    fireEvent.click(screen.getByRole("button", { name: "Generate atmosphere background" }));

    expect(await screen.findByText("Job details")).toBeTruthy();
    expect(screen.getByText("job-live-1")).toBeTruthy();
    expect(screen.getByText("seedance-video / live")).toBeTruthy();
    expect(screen.getByText("external-live-1")).toBeTruthy();
    expect(screen.getByText("processing")).toBeTruthy();
    expect(screen.getByText("Retry count 2")).toBeTruthy();
  });

  it("cancels a running atmosphere job from the panel", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            data: {
              job: {
                id: "job-2",
                status: "running",
                progress: 35
              }
            }
          }),
          { status: 201 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            data: {
              job: {
                id: "job-2",
                status: "failed",
                progress: 0,
                errorMessage: "Seedance job cancelled"
              }
            }
          }),
          { status: 200 }
        )
      );
    vi.stubGlobal("fetch", fetchMock);

    render(<AtmosphereCreatorPanel projectId="project-1" />);
    fireEvent.click(screen.getByRole("button", { name: "Generate atmosphere background" }));

    expect(await screen.findByRole("button", { name: "Cancel generation" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cancel generation" }));

    await waitFor(() =>
      expect(fetchMock).toHaveBeenLastCalledWith(
        "/api/ai/jobs/job-2",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ action: "cancel" })
        })
      )
    );
    expect(await screen.findByText("Seedance job cancelled")).toBeTruthy();
  });

  it("shows retry semantics when atmosphere generation creation fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ ok: false, error: "Provider offline" }), {
          status: 503
        })
      )
    );

    render(<AtmosphereCreatorPanel projectId="project-1" />);
    fireEvent.click(screen.getByRole("button", { name: "Generate atmosphere background" }));

    expect(await screen.findByText("Provider offline")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry atmosphere generation" })).toBeTruthy();
  });
});
