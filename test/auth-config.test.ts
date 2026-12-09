import { describe, expect, it } from "vitest";

import { createAuthConfig } from "@/lib/auth-config";
import type { AuthEnv } from "@/lib/env";

const ENV: AuthEnv = {
  googleClientId: "google-client-id",
  googleClientSecret: "google-client-secret",
  authSecret: "a-secret-that-is-long-enough-to-pass-validation",
  authUrl: "http://localhost:3000",
  isProduction: false,
};

type LooseCallback = (params: Record<string, unknown>) => Promise<unknown>;

function config() {
  return createAuthConfig(ENV);
}

function callback(name: string): LooseCallback {
  return (config().callbacks as Record<string, LooseCallback>)[name];
}

describe("createAuthConfig", () => {
  it("configures the Google provider with state and PKCE checks", () => {
    const provider = config().providers[0] as {
      id: string;
      options?: {
        clientId?: string;
        clientSecret?: string;
        checks?: string[];
      };
    };

    expect(provider.id).toBe("google");
    expect(provider.options?.clientId).toBe(ENV.googleClientId);
    expect(provider.options?.clientSecret).toBe(ENV.googleClientSecret);
    expect(provider.options?.checks).toEqual(
      expect.arrayContaining(["pkce", "state"]),
    );
  });

  it("uses encrypted JWT sessions with a bounded lifetime", () => {
    expect(config().session?.strategy).toBe("jwt");
    expect(config().session?.maxAge).toBe(30 * 24 * 60 * 60);
    expect(config().session?.updateAge).toBe(24 * 60 * 60);
  });

  it("points sign-in and error pages at the login screen", () => {
    expect(config().pages?.signIn).toBe("/login");
    expect(config().pages?.error).toBe("/login");
  });
});

describe("signIn callback", () => {
  it("accepts verified Google profiles", async () => {
    const result = await callback("signIn")({
      account: { provider: "google" },
      profile: { email_verified: true },
    });

    expect(result).toBe(true);
  });

  it("rejects unverified Google profiles", async () => {
    const result = await callback("signIn")({
      account: { provider: "google" },
      profile: { email_verified: false },
    });

    expect(result).toBe(false);
  });

  it("does not interfere with other providers", async () => {
    const result = await callback("signIn")({
      account: { provider: "github" },
      profile: {},
    });

    expect(result).toBe(true);
  });
});

describe("jwt callback", () => {
  it("stores identity claims and removes provider tokens", async () => {
    const token = (await callback("jwt")({
      token: {
        sub: "subject",
        access_token: "access",
        refresh_token: "refresh",
        id_token: "id",
        expires_at: 123,
      },
      user: {
        id: "user-1",
        name: "Ada Lovelace",
        email: "ada@example.com",
        image: "https://lh3.googleusercontent.com/photo",
      },
    })) as Record<string, unknown>;

    expect(token.id).toBe("user-1");
    expect(token.name).toBe("Ada Lovelace");
    expect(token.email).toBe("ada@example.com");
    expect(token.picture).toBe("https://lh3.googleusercontent.com/photo");
    expect(token.access_token).toBeUndefined();
    expect(token.refresh_token).toBeUndefined();
    expect(token.id_token).toBeUndefined();
    expect(token.expires_at).toBeUndefined();
  });

  it("falls back to the token subject when the user id is missing", async () => {
    const token = (await callback("jwt")({
      token: { sub: "subject" },
      user: { name: "Ada" },
    })) as Record<string, unknown>;

    expect(token.id).toBe("subject");
  });
});

describe("session callback", () => {
  it("exposes only the narrow identity fields", async () => {
    const session = (await callback("session")({
      session: { user: {}, expires: "2099-01-01" },
      token: {
        id: "user-1",
        name: "Ada Lovelace",
        email: "ada@example.com",
        picture: "https://lh3.googleusercontent.com/photo",
        access_token: "should-not-appear",
      },
    })) as { user: Record<string, unknown> };

    expect(session.user).toEqual({
      id: "user-1",
      name: "Ada Lovelace",
      email: "ada@example.com",
      image: "https://lh3.googleusercontent.com/photo",
    });
  });

  it("uses the token subject when no id claim is present", async () => {
    const session = (await callback("session")({
      session: { user: {}, expires: "2099-01-01" },
      token: { sub: "subject" },
    })) as { user: Record<string, unknown> };

    expect(session.user.id).toBe("subject");
  });
});

describe("redirect callback", () => {
  const baseUrl = "https://app.example.com";

  it("allows same-origin destinations", async () => {
    await expect(
      callback("redirect")({ url: "/dashboard", baseUrl }),
    ).resolves.toBe("https://app.example.com/dashboard");
  });

  it("blocks cross-origin destinations", async () => {
    await expect(
      callback("redirect")({ url: "https://evil.example/phish", baseUrl }),
    ).resolves.toBe("https://app.example.com/dashboard");
  });
});
