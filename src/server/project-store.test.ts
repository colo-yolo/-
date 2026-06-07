import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ProjectStore } from "./project-store";

let tempDir: string;
let store: ProjectStore;

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), "holo-projects-"));
  store = ProjectStore.createForDirectory(tempDir);
});

afterEach(async () => {
  await rm(tempDir, { recursive: true, force: true });
});

describe("ProjectStore", () => {
  it("creates a user-owned 16:9 project with default hologram settings", async () => {
    const project = await store.createProject("user-1", {
      name: "云端机甲项目",
      description: "测试项目"
    });

    expect(project.userId).toBe("user-1");
    expect(project.hologramProfile.aspectRatio).toBe("16:9");
    expect(project.hologramProfile.resolutionWidth).toBe(1920);
  });

  it("lists only projects for the requested user", async () => {
    await store.createProject("user-1", { name: "A", description: "first" });
    await store.createProject("user-2", { name: "B", description: "second" });

    const projects = await store.listProjects("user-1");

    expect(projects).toHaveLength(1);
    expect(projects[0]?.name).toBe("A");
  });
});
