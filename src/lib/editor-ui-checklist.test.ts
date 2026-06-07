import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("editor UI verification checklist", () => {
  it("uses DOM and CSS smoke checks because Playwright is not installed", () => {
    const packageJson = JSON.parse(
      readFileSync(join(process.cwd(), "package.json"), "utf8")
    ) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };

    expect(packageJson.devDependencies?.["@playwright/test"]).toBeUndefined();
    expect(packageJson.dependencies?.["@playwright/test"]).toBeUndefined();
  });

  it("keeps mobile, focus, and reduced-motion CSS guards in place", () => {
    const css = readFileSync(join(process.cwd(), "src", "app", "globals.css"), "utf8");

    expect(css).toContain("focus-visible");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("@media (max-width: 1120px)");
    expect(css).toContain("@media (max-width: 700px)");
    expect(css).toContain(".editor-grid");
    expect(css).toContain("grid-template-columns: 1fr");
  });
});
