import { describe, expect, it } from "vitest";

import { safeRedirectPath, safeRedirectUrl } from "@/lib/redirects";

describe("safeRedirectPath", () => {
  it("keeps same-origin relative paths", () => {
    expect(safeRedirectPath("/dashboard")).toBe("/dashboard");
    expect(safeRedirectPath("/dashboard/settings?tab=profile#top")).toBe(
      "/dashboard/settings?tab=profile#top",
    );
  });

  it("trims surrounding whitespace", () => {
    expect(safeRedirectPath("  /dashboard  ")).toBe("/dashboard");
  });

  it("falls back for missing or empty values", () => {
    expect(safeRedirectPath(undefined)).toBe("/dashboard");
    expect(safeRedirectPath(null)).toBe("/dashboard");
    expect(safeRedirectPath("")).toBe("/dashboard");
  });

  it("falls back for paths that are not rooted at the origin", () => {
    expect(safeRedirectPath("dashboard")).toBe("/dashboard");
  });

  it("rejects absolute URLs", () => {
    expect(safeRedirectPath("https://evil.example/phish")).toBe("/dashboard");
  });

  it("rejects protocol-relative URLs", () => {
    expect(safeRedirectPath("//evil.example/phish")).toBe("/dashboard");
  });

  it("rejects backslashes, encoded backslashes, and control characters", () => {
    expect(safeRedirectPath("/\\evil.example")).toBe("/dashboard");
    expect(safeRedirectPath("/%5Cevil.example")).toBe("/dashboard");
    expect(safeRedirectPath("/dashboard\u0000")).toBe("/dashboard");
  });

  it("supports a custom fallback", () => {
    expect(safeRedirectPath("https://evil.example", "/login")).toBe("/login");
  });
});

describe("safeRedirectUrl", () => {
  const base = "https://app.example.com";

  it("resolves relative paths against the base URL", () => {
    expect(safeRedirectUrl("/dashboard", base)).toBe(
      "https://app.example.com/dashboard",
    );
  });

  it("keeps same-origin absolute URLs", () => {
    expect(safeRedirectUrl("https://app.example.com/settings", base)).toBe(
      "https://app.example.com/settings",
    );
  });

  it("rejects cross-origin URLs", () => {
    expect(safeRedirectUrl("https://evil.example/phish", base)).toBe(
      "https://app.example.com/dashboard",
    );
  });

  it("rejects protocol-relative cross-origin URLs", () => {
    expect(safeRedirectUrl("//evil.example/phish", base)).toBe(
      "https://app.example.com/dashboard",
    );
  });

  it("rejects non-http schemes", () => {
    expect(safeRedirectUrl("javascript:alert(1)", base)).toBe(
      "https://app.example.com/dashboard",
    );
  });

  it("rejects backslashes and encoded backslashes", () => {
    expect(safeRedirectUrl("/\\evil.example", base)).toBe(
      "https://app.example.com/dashboard",
    );
    expect(safeRedirectUrl("/%5Cevil.example", base)).toBe(
      "https://app.example.com/dashboard",
    );
  });

  it("falls back for non-string values", () => {
    expect(safeRedirectUrl(undefined, base)).toBe(
      "https://app.example.com/dashboard",
    );
  });

  it("returns the fallback when the base URL is invalid", () => {
    expect(safeRedirectUrl("/dashboard", "not-a-url")).toBe("/dashboard");
  });
});
