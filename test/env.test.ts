import { describe, expect, it } from "vitest";

import { AuthEnvironmentError, getAuthEnv } from "@/lib/env";

const BASE_ENV = {
  GOOGLE_CLIENT_ID: "client-id",
  GOOGLE_CLIENT_SECRET: "client-secret",
  AUTH_SECRET: "a-secret-that-is-long-enough-to-pass-validation",
  AUTH_URL: "http://localhost:3000",
};

describe("getAuthEnv", () => {
  it("reads and trims the required values", () => {
    const env = getAuthEnv({
      ...BASE_ENV,
      GOOGLE_CLIENT_ID: "  client-id  ",
      GOOGLE_CLIENT_SECRET: "  client-secret  ",
      AUTH_URL: "https://app.example.com/",
    });

    expect(env).toEqual({
      googleClientId: "client-id",
      googleClientSecret: "client-secret",
      authSecret: BASE_ENV.AUTH_SECRET,
      authUrl: "https://app.example.com",
      isProduction: false,
    });
  });

  it("requires GOOGLE_CLIENT_ID", () => {
    expect(() =>
      getAuthEnv({ ...BASE_ENV, GOOGLE_CLIENT_ID: "" }),
    ).toThrowError(/GOOGLE_CLIENT_ID/);
  });

  it("requires GOOGLE_CLIENT_SECRET", () => {
    expect(() =>
      getAuthEnv({ ...BASE_ENV, GOOGLE_CLIENT_SECRET: "   " }),
    ).toThrowError(/GOOGLE_CLIENT_SECRET/);
  });

  it("requires AUTH_SECRET", () => {
    expect(() =>
      getAuthEnv({ ...BASE_ENV, AUTH_SECRET: undefined }),
    ).toThrowError(/AUTH_SECRET/);
  });

  it("requires AUTH_SECRET to be at least 32 characters", () => {
    expect(() =>
      getAuthEnv({ ...BASE_ENV, AUTH_SECRET: "too-short" }),
    ).toThrowError(/at least 32 characters/);
  });

  it("requires AUTH_URL", () => {
    expect(() =>
      getAuthEnv({ ...BASE_ENV, AUTH_URL: "" }),
    ).toThrowError(/AUTH_URL/);
  });

  it("rejects a malformed AUTH_URL", () => {
    expect(() =>
      getAuthEnv({ ...BASE_ENV, AUTH_URL: "not-a-url" }),
    ).toThrowError(/valid absolute URL/);
  });

  it("rejects non-http protocols", () => {
    expect(() =>
      getAuthEnv({ ...BASE_ENV, AUTH_URL: "ftp://app.example.com" }),
    ).toThrowError(/http or https/);
  });

  it("rejects an AUTH_URL that contains a path", () => {
    expect(() =>
      getAuthEnv({ ...BASE_ENV, AUTH_URL: "https://app.example.com/login" }),
    ).toThrowError(/origin without a path/);
  });

  it("requires https in production for non-local hosts", () => {
    expect(() =>
      getAuthEnv({
        ...BASE_ENV,
        NODE_ENV: "production",
        AUTH_URL: "http://app.example.com",
      }),
    ).toThrowError(/https in production/);
  });

  it("allows https in production", () => {
    const env = getAuthEnv({
      ...BASE_ENV,
      NODE_ENV: "production",
      AUTH_URL: "https://app.example.com",
    });

    expect(env.authUrl).toBe("https://app.example.com");
    expect(env.isProduction).toBe(true);
  });

  it("allows http for localhost in production", () => {
    const env = getAuthEnv({
      ...BASE_ENV,
      NODE_ENV: "production",
      AUTH_URL: "http://localhost:3000",
    });

    expect(env.authUrl).toBe("http://localhost:3000");
  });

  it("uses a distinct error type for configuration problems", () => {
    expect(() => getAuthEnv({})).toThrowError(AuthEnvironmentError);
  });
});
