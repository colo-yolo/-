// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MaterialImportPanel } from "./MaterialImportPanel";

const router = vi.hoisted(() => ({
  refresh: vi.fn()
}));

vi.mock("next/navigation", () => ({
  useRouter: () => router
}));

beforeEach(() => {
  router.refresh.mockReset();
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true, data: {} }), {
        status: 201
      })
    )
  );
});

describe("MaterialImportPanel", () => {
  it("renders a creator-friendly material import entry", () => {
    const { container } = render(<MaterialImportPanel projectId="project-1" />);

    expect(container.querySelector(".material-import-panel")).toBeTruthy();
    expect(container.querySelector("#material-kind")).toBeTruthy();
    expect(screen.getByRole("button")).toBeTruthy();
    expect(screen.getByText("PNG, JPG, WebP, MP4 or WebM")).toBeTruthy();
  });

  it("uploads a selected local file through the local asset API with saving and saved feedback", async () => {
    let resolveUpload: (response: Response) => void = () => undefined;
    const uploadResponse = new Promise<Response>((resolve) => {
      resolveUpload = resolve;
    });
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(uploadResponse));
    render(<MaterialImportPanel projectId="project-1" />);

    const file = new File([new Uint8Array([1, 2, 3])], "local-plate.png", {
      type: "image/png"
    });
    fireEvent.change(screen.getByLabelText("Local file"), {
      target: {
        files: [file]
      }
    });
    fireEvent.click(screen.getByRole("button", { name: "Save material" }));

    expect(screen.getByRole("button", { name: "Saving material" })).toBeTruthy();

    resolveUpload(
      new Response(
        JSON.stringify({
          ok: true,
          data: {
            material: {
              title: "Local plate",
              kind: "uploaded-image",
              url: "/api/assets/user-1/local-plate.png"
            }
          }
        }),
        {
        status: 201
        }
      )
    );

    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));

    const [url, init] = vi.mocked(fetch).mock.calls[0] ?? [];
    expect(url).toBe("/api/assets/upload");
    expect(init?.method).toBe("POST");
    expect(init?.body).toBeInstanceOf(FormData);

    const body = init?.body as FormData;
    expect(body.get("projectId")).toBe("project-1");
    expect(body.get("file")).toBe(file);
    expect(router.refresh).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("Saved to material library")).toBeTruthy();
    expect(await screen.findByText("Imported material saved")).toBeTruthy();
    expect(screen.getByText("Local plate")).toBeTruthy();
  });

  it("clears a selected local file and restores URL import", () => {
    render(<MaterialImportPanel projectId="project-1" />);

    const file = new File([new Uint8Array([1, 2, 3])], "local-plate.png", {
      type: "image/png"
    });
    fireEvent.change(screen.getByLabelText("Local file"), {
      target: {
        files: [file]
      }
    });

    expect(screen.getByText("local-plate.png")).toBeTruthy();
    expect((screen.getByLabelText("Material URL") as HTMLInputElement).disabled).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Clear selected file" }));

    expect(screen.queryByText("local-plate.png")).toBeNull();
    expect((screen.getByLabelText("Material URL") as HTMLInputElement).disabled).toBe(false);
  });

  it("validates URL imports before submitting", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<MaterialImportPanel projectId="project-1" />);

    fireEvent.change(screen.getByLabelText("Material URL"), {
      target: { value: "ftp://assets.local/loop.mp4" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Save material" }));

    expect(screen.getByText("Enter a valid http or https URL")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows a selected file summary and server error details", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ ok: false, error: "Unsupported upload type" }), {
          status: 400
        })
      )
    );
    render(<MaterialImportPanel projectId="project-1" />);

    const file = new File([new Uint8Array([1, 2, 3, 4])], "bad-loop.gif", {
      type: "image/gif"
    });
    fireEvent.change(screen.getByLabelText("Local file"), {
      target: {
        files: [file]
      }
    });

    expect(screen.getByText("bad-loop.gif")).toBeTruthy();
    expect(screen.getByText("4 B")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Save material" }));

    expect(await screen.findByText("Unsupported upload type")).toBeTruthy();
    expect(router.refresh).not.toHaveBeenCalled();
  });
});
