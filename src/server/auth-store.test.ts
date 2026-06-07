import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AuthStore } from "./auth-store";

let tempDir: string;
let store: AuthStore;

beforeEach(async () => {
  tempDir = await mkdtemp(join(tmpdir(), "holo-auth-"));
  store = AuthStore.createForDirectory(tempDir);
});

afterEach(async () => {
  await rm(tempDir, { recursive: true, force: true });
});

describe("AuthStore", () => {
  it("registers a user and prevents duplicate emails", async () => {
    const user = await store.register("pilot@example.com", "mecha-lab-123");

    expect(user.email).toBe("pilot@example.com");
    await expect(store.register("pilot@example.com", "another-pass")).rejects.toThrow(
      "Email already registered"
    );
  });

  it("logs in a registered user and creates a session", async () => {
    const user = await store.register("pilot@example.com", "mecha-lab-123");
    const session = await store.login("pilot@example.com", "mecha-lab-123");

    expect(session.userId).toBe(user.id);
    await expect(store.getUserBySession(session.token)).resolves.toMatchObject({
      email: "pilot@example.com"
    });
  });

  it("rejects invalid credentials", async () => {
    await store.register("pilot@example.com", "mecha-lab-123");

    await expect(store.login("pilot@example.com", "wrong")).rejects.toThrow(
      "Invalid credentials"
    );
  });
});
