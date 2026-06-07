import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type PackageJson = {
  scripts?: Record<string, string>;
};

describe("runtime configuration", () => {
  it("uses the standalone server start command when Next builds standalone output", () => {
    const nextConfig = readFileSync(join(process.cwd(), "next.config.ts"), "utf8");
    const packageJson = JSON.parse(
      readFileSync(join(process.cwd(), "package.json"), "utf8")
    ) as PackageJson;

    if (!nextConfig.includes('output: "standalone"')) {
      return;
    }

    expect(packageJson.scripts?.start).toBe("node .next/standalone/server.js");
  });
});
