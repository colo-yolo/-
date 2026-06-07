import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./passwords";

describe("password helpers", () => {
  it("hashes a password without storing the raw value", async () => {
    const hash = await hashPassword("correct horse battery staple");

    expect(hash).not.toContain("correct horse battery staple");
    expect(hash.split(":")).toHaveLength(3);
  });

  it("verifies matching passwords and rejects wrong passwords", async () => {
    const hash = await hashPassword("mecha-lab-123");

    await expect(verifyPassword("mecha-lab-123", hash)).resolves.toBe(true);
    await expect(verifyPassword("wrong-password", hash)).resolves.toBe(false);
  });
});
