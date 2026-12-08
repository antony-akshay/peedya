import { describe, expect, it } from "vitest";

import { getAuthErrorMessage } from "@/lib/auth-errors";

const DEFAULT_MESSAGE =
  "Something went wrong while signing in. Please try again.";

describe("getAuthErrorMessage", () => {
  it("maps a raw Auth.js error code", () => {
    expect(getAuthErrorMessage("AccessDenied")).toBe(
      "Google sign-in was cancelled or access was denied.",
    );
  });

  it("maps an error-like object with a type", () => {
    expect(getAuthErrorMessage({ type: "OAuthAccountNotLinked" })).toBe(
      "This email is already linked to another sign-in method. Use the original method to continue.",
    );
  });

  it("maps an error-like object with a meaningful name", () => {
    expect(getAuthErrorMessage({ name: "Configuration" })).toMatch(
      /not configured correctly/,
    );
  });

  it("falls back for unknown error codes", () => {
    expect(getAuthErrorMessage("SomeNewProviderError")).toBe(DEFAULT_MESSAGE);
  });

  it("falls back for missing or opaque errors", () => {
    expect(getAuthErrorMessage(undefined)).toBe(DEFAULT_MESSAGE);
    expect(getAuthErrorMessage(null)).toBe(DEFAULT_MESSAGE);
    expect(getAuthErrorMessage(new Error("raw provider detail"))).toBe(
      DEFAULT_MESSAGE,
    );
  });

  it("does not leak raw provider messages", () => {
    const message = getAuthErrorMessage(
      new Error("https://internal.example/secret-token"),
    );

    expect(message).not.toContain("internal.example");
    expect(message).not.toContain("secret-token");
  });

  it("supports a context-specific fallback", () => {
    expect(getAuthErrorMessage(new Error("boom"), "Custom fallback")).toBe(
      "Custom fallback",
    );
  });

  it("still maps known codes when a custom fallback is provided", () => {
    expect(getAuthErrorMessage("AccessDenied", "Custom fallback")).toBe(
      "Google sign-in was cancelled or access was denied.",
    );
  });
});
