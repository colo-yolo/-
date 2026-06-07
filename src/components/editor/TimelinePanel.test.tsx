// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CompositionLayer } from "@/lib/types";
import { TimelinePanel } from "./TimelinePanel";

function createLayer(input: Partial<CompositionLayer> & { id: string; name: string }): CompositionLayer {
  return {
    id: input.id,
    name: input.name,
    templateId: input.templateId ?? "combat-hud",
    type: input.type ?? "background",
    startMs: input.startMs ?? 0,
    endMs: input.endMs ?? 4000,
    zIndex: input.zIndex ?? 0,
    visible: input.visible ?? true,
    params: input.params ?? {}
  };
}

const layers = [
  createLayer({ id: "beam", name: "Weapon beam", startMs: 1200, endMs: 5200, zIndex: 3 }),
  createLayer({ id: "hud", name: "HUD sweep", startMs: 0, endMs: 8000, zIndex: 5 })
];

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("TimelinePanel", () => {
  it("renders selectable clips with clear timing labels", () => {
    render(<TimelinePanel layers={layers} />);

    expect(screen.getByRole("button", { name: "Select layer Weapon beam" })).toBeTruthy();
    expect(screen.getByText("1.2s - 5.2s")).toBeTruthy();
    expect(screen.getByText("z3")).toBeTruthy();
  });

  it("selects a layer and adjusts start/end timing locally", () => {
    render(<TimelinePanel layers={layers} />);

    fireEvent.click(screen.getByRole("button", { name: "Select layer Weapon beam" }));
    expect(
      screen.getByRole("button", { name: "Select layer Weapon beam" }).getAttribute("aria-pressed")
    ).toBe("true");
    expect((screen.getByLabelText("Layer start seconds") as HTMLInputElement).value).toBe("1.2");
    expect((screen.getByLabelText("Layer end seconds") as HTMLInputElement).value).toBe("5.2");

    fireEvent.change(screen.getByLabelText("Layer start seconds"), {
      target: { value: "1.5" }
    });
    fireEvent.change(screen.getByLabelText("Layer end seconds"), {
      target: { value: "6.4" }
    });

    expect(screen.getByText("1.5s - 6.4s")).toBeTruthy();
    expect(screen.getByLabelText("Selected layer summary").textContent).toContain("Weapon beam");
  });

  it("selects a layer by clicking the clip track", () => {
    render(<TimelinePanel layers={layers} />);

    fireEvent.click(screen.getByRole("button", { name: "Select clip Weapon beam" }));

    expect(
      screen.getByRole("button", { name: "Select layer Weapon beam" }).getAttribute("aria-pressed")
    ).toBe("true");
    expect(screen.getByLabelText("Selected layer summary").textContent).toContain("Weapon beam");
  });

  it("shows a playhead shell and dirty state before layer edits finish saving", async () => {
    let resolvePatch: (response: Response) => void = () => undefined;
    const patchResponse = new Promise<Response>((resolve) => {
      resolvePatch = resolve;
    });
    const fetchMock = vi.fn().mockReturnValue(patchResponse);
    vi.stubGlobal("fetch", fetchMock);

    render(<TimelinePanel layers={layers} projectId="project-1" />);
    expect((screen.getByLabelText("Timeline playhead") as HTMLInputElement).value).toBe("0.0");

    fireEvent.change(screen.getByLabelText("Timeline playhead"), {
      target: { value: "2.4" }
    });
    expect(screen.getByText("Playhead 2.4s")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Select layer Weapon beam" }));
    fireEvent.change(screen.getByLabelText("Layer start seconds"), {
      target: { value: "2.0" }
    });

    expect(screen.getByText("Unsaved layer changes")).toBeTruthy();

    resolvePatch(
      new Response(JSON.stringify({ ok: true, data: { layer: layers[0] } }), { status: 200 })
    );
    expect(await screen.findByText("Layer changes saved")).toBeTruthy();
  });

  it("persists timing, visibility, and z-index edits for a project layer with save feedback", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true, data: { layer: layers[0] } }), { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<TimelinePanel layers={layers} projectId="project-1" />);
    fireEvent.click(screen.getByRole("button", { name: "Select layer Weapon beam" }));
    fireEvent.change(screen.getByLabelText("Layer start seconds"), {
      target: { value: "2.0" }
    });
    fireEvent.change(screen.getByLabelText("Layer end seconds"), {
      target: { value: "6.0" }
    });
    fireEvent.click(screen.getByRole("checkbox", { name: "Layer visible" }));
    fireEvent.change(screen.getByLabelText("Layer z-index"), {
      target: { value: "-2" }
    });

    expect(fetchMock).toHaveBeenLastCalledWith(
      "/api/projects/project-1/layers/beam",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ zIndex: -2 })
      })
    );
    expect(await screen.findByText("Layer changes saved")).toBeTruthy();
  });

  it("shows project layer persistence errors inline", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: false, error: "Layer not found" }), { status: 404 })
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<TimelinePanel layers={layers} projectId="project-1" />);
    fireEvent.click(screen.getByRole("button", { name: "Select layer Weapon beam" }));
    fireEvent.change(screen.getByLabelText("Layer start seconds"), {
      target: { value: "2.0" }
    });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(await screen.findByText("Layer not found")).toBeTruthy();
  });
});
