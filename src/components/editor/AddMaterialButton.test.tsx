// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AddMaterialButton } from "./AddMaterialButton";

const router = vi.hoisted(() => ({
  refresh: vi.fn()
}));

vi.mock("next/navigation", () => ({
  useRouter: () => router
}));

beforeEach(() => {
  router.refresh.mockReset();
  vi.restoreAllMocks();
});

describe("AddMaterialButton", () => {
  it("shows an added state after adding a material to the background", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ ok: true, data: { layer: { id: "layer-1" } } }), {
          status: 201
        })
      )
    );

    render(<AddMaterialButton materialId="material-1" projectId="project-1" />);
    fireEvent.click(screen.getByRole("button", { name: "Add to background" }));

    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("button", { name: "Added to background" })).toBeTruthy();
    expect(router.refresh).toHaveBeenCalledTimes(1);
  });

  it("shows server error details when adding fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ ok: false, error: "Material not found" }), {
          status: 404
        })
      )
    );

    render(<AddMaterialButton materialId="missing" projectId="project-1" />);
    fireEvent.click(screen.getByRole("button", { name: "Add to background" }));

    expect(await screen.findByText("Material not found")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry add to background" })).toBeTruthy();
    expect(router.refresh).not.toHaveBeenCalled();
  });
});
