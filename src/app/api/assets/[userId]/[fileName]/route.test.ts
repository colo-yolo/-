import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "@/server/http";

vi.mock("@/server/http", async () => {
  const actual = await vi.importActual<typeof import("@/server/http")>("@/server/http");
  return {
    ...actual,
    getCurrentUser: vi.fn()
  };
});

const mockedGetCurrentUser = vi.mocked(getCurrentUser);

let tempDir: string;
const originalDataDir = process.env.HOLO_DATA_DIR;

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), "holo-asset-read-route-"));
  process.env.HOLO_DATA_DIR = tempDir;
  vi.resetModules();
});

afterEach(async () => {
  process.env.HOLO_DATA_DIR = originalDataDir;
  mockedGetCurrentUser.mockReset();
  await rm(tempDir, { recursive: true, force: true });
});

describe("GET /api/assets/[userId]/[fileName]", () => {
  it("returns only files owned by the logged-in user", async () => {
    mockedGetCurrentUser.mockResolvedValue({
      id: "user-1",
      email: "pilot@example.com",
      displayName: "pilot",
      createdAt: "2026-06-07T00:00:00.000Z"
    });
    const userDir = join(tempDir, "assets", "user-1");
    await mkdir(userDir, { recursive: true });
    await writeFile(join(userDir, "plate.png"), new Uint8Array([1, 2, 3]));
    const { GET } = await import("./route");

    const response = await GET(new Request("http://test.local/api/assets/user-1/plate.png"), {
      params: Promise.resolve({ userId: "user-1", fileName: "plate.png" })
    });

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(Array.from(new Uint8Array(await response.arrayBuffer()))).toEqual([1, 2, 3]);
  });

  it("blocks attempts to read another user's asset", async () => {
    mockedGetCurrentUser.mockResolvedValue({
      id: "user-1",
      email: "pilot@example.com",
      displayName: "pilot",
      createdAt: "2026-06-07T00:00:00.000Z"
    });
    const { GET } = await import("./route");

    const response = await GET(new Request("http://test.local/api/assets/user-2/plate.png"), {
      params: Promise.resolve({ userId: "user-2", fileName: "plate.png" })
    });

    expect(response.status).toBe(403);
  });

  it("rejects path traversal filenames", async () => {
    mockedGetCurrentUser.mockResolvedValue({
      id: "user-1",
      email: "pilot@example.com",
      displayName: "pilot",
      createdAt: "2026-06-07T00:00:00.000Z"
    });
    const { GET } = await import("./route");

    const response = await GET(new Request("http://test.local/api/assets/user-1/..%2Fsecret.png"), {
      params: Promise.resolve({ userId: "user-1", fileName: "../secret.png" })
    });

    expect(response.status).toBe(400);
  });
});
