// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MaterialAsset, MaterialAssetKind, MaterialAssetSource } from "@/lib/types";
import { MaterialLibraryPanel } from "./MaterialLibraryPanel";

const router = vi.hoisted(() => ({
  refresh: vi.fn()
}));

vi.mock("next/navigation", () => ({
  useRouter: () => router
}));

function createMaterial(input: {
  id: string;
  kind: MaterialAssetKind;
  source: MaterialAssetSource;
  title: string;
  tags?: string[];
  sourcePrompt?: string;
  durationMs?: number;
}): MaterialAsset {
  return {
    id: input.id,
    userId: "user-1",
    projectId: "project-1",
    kind: input.kind,
    title: input.title,
    description: `${input.title} description`,
    source: input.source,
    url: `stub://${input.id}`,
    thumbnailUrl: `stub://${input.id}/thumb`,
    durationMs: input.durationMs,
    width: 1920,
    height: 1080,
    originJobId: input.source === "user-generated" ? `job-${input.id}` : undefined,
    sourcePrompt: input.sourcePrompt,
    tags: input.tags ?? [],
    metadataJson: {
      previewRenderer: input.kind.includes("image") ? "image-url" : "video-url",
      style: input.tags?.[0]
    },
    createdAt: "2026-06-07T00:00:00.000Z"
  };
}

const generatedVideo = createMaterial({
  id: "generated-video",
  kind: "generated-video",
  source: "user-generated",
  title: "Blue particle atmosphere",
  tags: ["particle-field", "hangar-lights"],
  sourcePrompt: "blue particle field with soft hangar lights",
  durationMs: 8000
});

const uploadedImage = createMaterial({
  id: "uploaded-image",
  kind: "uploaded-image",
  source: "user-uploaded",
  title: "Cabinet acrylic photo",
  tags: ["reference", "acrylic"]
});

const uploadedVideo = createMaterial({
  id: "uploaded-video",
  kind: "uploaded-video",
  source: "user-uploaded",
  title: "Rotor loop video",
  tags: ["rotor", "loop"],
  durationMs: 4200
});

beforeEach(() => {
  router.refresh.mockReset();
  Object.assign(navigator, {
    clipboard: {
      writeText: vi.fn().mockResolvedValue(undefined)
    }
  });
});

describe("MaterialLibraryPanel", () => {
  it("shows generated materials as creator-friendly cards", () => {
    render(<MaterialLibraryPanel materials={[generatedVideo]} projectId="project-1" />);

    expect(screen.getByText("Blue particle atmosphere")).toBeTruthy();
    expect(screen.getByText("8.0s")).toBeTruthy();
    expect(screen.getByText("particle-field")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add to background" })).toBeTruthy();
  });

  it("filters materials by source and media tabs", () => {
    render(
      <MaterialLibraryPanel
        materials={[generatedVideo, uploadedImage, uploadedVideo]}
        projectId="project-1"
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "User imports" }));
    expect(screen.queryByText("Blue particle atmosphere")).toBeNull();
    expect(screen.getByText("Cabinet acrylic photo")).toBeTruthy();
    expect(screen.getByText("Rotor loop video")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Images" }));
    expect(screen.getByText("Cabinet acrylic photo")).toBeTruthy();
    expect(screen.queryByText("Rotor loop video")).toBeNull();
  });

  it("searches by title, tag, and source prompt", () => {
    render(
      <MaterialLibraryPanel
        materials={[generatedVideo, uploadedImage, uploadedVideo]}
        projectId="project-1"
      />
    );

    fireEvent.change(screen.getByLabelText("Search materials"), {
      target: { value: "soft hangar" }
    });
    expect(screen.getByText("Blue particle atmosphere")).toBeTruthy();
    expect(screen.queryByText("Cabinet acrylic photo")).toBeNull();

    fireEvent.change(screen.getByLabelText("Search materials"), {
      target: { value: "acrylic" }
    });
    expect(screen.getByText("Cabinet acrylic photo")).toBeTruthy();
    expect(screen.queryByText("Blue particle atmosphere")).toBeNull();
  });

  it("copies prompts with visible success feedback and opens a focused preview", async () => {
    render(<MaterialLibraryPanel materials={[generatedVideo]} projectId="project-1" />);

    fireEvent.click(screen.getByRole("button", { name: "Copy prompt" }));
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      "blue particle field with soft hangar lights"
    );
    expect(await screen.findByText("Prompt copied")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Preview material" }));
    expect(screen.getByRole("dialog", { name: "Material preview" })).toBeTruthy();
    expect(screen.getByText("blue particle field with soft hangar lights")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Close preview" }));
    expect(screen.queryByRole("dialog", { name: "Material preview" })).toBeNull();
  });

  it("shows copy failure feedback when clipboard write fails", async () => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockRejectedValue(new Error("clipboard denied"))
      }
    });
    render(<MaterialLibraryPanel materials={[generatedVideo]} projectId="project-1" />);

    fireEvent.click(screen.getByRole("button", { name: "Copy prompt" }));

    expect(await screen.findByText("Copy failed")).toBeTruthy();
  });

  it("renders preset inspiration cards when the library is empty", () => {
    render(<MaterialLibraryPanel materials={[]} projectId="project-1" />);

    expect(screen.getByLabelText("Inspiration presets")).toBeTruthy();
    expect(screen.getByText("Low-speed star field")).toBeTruthy();
    expect(screen.getByText("Hangar cold lights")).toBeTruthy();
  });
});
