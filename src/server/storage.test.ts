import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { JsonFileStore } from "./storage";

interface TestRecord {
  id: string;
  name: string;
}

let tempDir: string;

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), "holo-store-"));
});

afterEach(async () => {
  await rm(tempDir, { recursive: true, force: true });
});

describe("JsonFileStore", () => {
  it("returns a default value when the file does not exist", async () => {
    const store = new JsonFileStore<TestRecord[]>(join(tempDir, "records.json"), []);

    await expect(store.read()).resolves.toEqual([]);
  });

  it("writes and reads JSON data", async () => {
    const store = new JsonFileStore<TestRecord[]>(join(tempDir, "records.json"), []);

    await store.write([{ id: "one", name: "Alpha" }]);

    await expect(store.read()).resolves.toEqual([{ id: "one", name: "Alpha" }]);
  });
});
