// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { CompositionLayer, MaterialAsset, Project } from "@/lib/types";
import { EditorShell } from "./EditorShell";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: vi.fn()
  })
}));

const project: Project = {
  id: "project-1",
  userId: "user-1",
  name: "Desktop cabinet test",
  description: "Workbench layout test",
  thumbnailGradient: "linear-gradient(135deg, #eef6f7, #f7f7f3)",
  updatedAt: "2026-06-07T00:00:00.000Z",
  layerIds: ["layer-1", "layer-weapon"],
  hologramProfile: {
    aspectRatio: "16:9",
    resolutionWidth: 1920,
    resolutionHeight: 1080,
    fps: 30,
    acrylicAngleDeg: 45,
    mirrorMode: "horizontal",
    blackThreshold: 0.08,
    brightnessFactor: 0.65,
    contrastFactor: 1.2,
    safeArea: { x: 0.1, y: 0.1, width: 0.8, height: 0.8 }
  },
  calibration: {
    modelBounds: { x: 0.42, y: 0.18, width: 0.16, height: 0.66 },
    modelCenter: { x: 0.5, y: 0.5 },
    groundAnchor: { x: 0.5, y: 0.82 },
    headAnchor: { x: 0.5, y: 0.24 },
    weaponAnchor: { x: 0.62, y: 0.44 },
    safeArea: { x: 0.34, y: 0.12, width: 0.32, height: 0.76 }
  }
};

const layers: CompositionLayer[] = [
  {
    id: "layer-1",
    name: "Particle atmosphere",
    templateId: "material-video",
    type: "background",
    startMs: 0,
    endMs: 8000,
    zIndex: 0,
    visible: true,
    params: {},
    sourceMaterialId: "material-1",
    materialUrl: "stub://atmosphere/material-1",
    previewRenderer: "css-atmosphere"
  },
  {
    id: "layer-weapon",
    name: "Weapon beam",
    templateId: "weapon-beam",
    type: "interactive",
    startMs: 2400,
    endMs: 6200,
    zIndex: 3,
    visible: true,
    params: {
      color: "#2f817b",
      intensity: 0.9
    }
  }
];

const materials: MaterialAsset[] = [
  {
    id: "material-1",
    userId: "user-1",
    projectId: "project-1",
    kind: "generated-video",
    title: "Particle atmosphere",
    description: "Soft particle background",
    source: "user-generated",
    url: "stub://atmosphere/material-1",
    thumbnailUrl: "stub://atmosphere/material-1/thumbnail",
    durationMs: 8000,
    width: 1920,
    height: 1080,
    originJobId: "job-1",
    sourcePrompt: "low speed star field",
    tags: ["particle-field"],
    metadataJson: { previewRenderer: "css-atmosphere" },
    createdAt: "2026-06-07T00:00:00.000Z"
  }
];

describe("EditorShell", () => {
  it("renders the creator workbench regions", () => {
    const { container } = render(<EditorShell project={project} layers={layers} materials={materials} />);

    expect(container.querySelector(".editor-workspace")).toBeTruthy();
    expect(container.querySelector(".workbench-rail")).toBeTruthy();
    expect(container.querySelector(".editor-main")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Screen output view" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Hologram simulation view" })).toBeTruthy();
    expect(screen.getByText("Screen output active")).toBeTruthy();
  });

  it("shows a visible preview mode status while switching modes", () => {
    render(<EditorShell project={project} layers={layers} materials={materials} />);

    fireEvent.click(screen.getByRole("button", { name: "Hologram simulation view" }));
    expect(screen.getByText("Hologram simulation active")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Screen output view" }));
    expect(screen.getByText("Screen output active")).toBeTruthy();
  });

  it("updates the right inspector when a timeline layer is selected", () => {
    render(<EditorShell project={project} layers={layers} materials={materials} />);

    fireEvent.click(screen.getByRole("button", { name: "Select layer Weapon beam" }));

    expect(screen.getByLabelText("Selected inspector layer").textContent).toContain("Weapon beam");
    expect(screen.getByDisplayValue("#2f817b")).toBeTruthy();
  });
});
