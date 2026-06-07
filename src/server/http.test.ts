import { afterEach, describe, expect, it } from "vitest";
import { shouldUseSecureCookies } from "./http";

const originalCookieSecure = process.env.COOKIE_SECURE;

afterEach(() => {
  process.env.COOKIE_SECURE = originalCookieSecure;
});

describe("cookie security config", () => {
  it("allows explicit insecure cookies for HTTP/IP deployments", () => {
    process.env.COOKIE_SECURE = "false";

    expect(shouldUseSecureCookies()).toBe(false);
  });

  it("uses secure cookies when explicitly enabled", () => {
    process.env.COOKIE_SECURE = "true";

    expect(shouldUseSecureCookies()).toBe(true);
  });
});
