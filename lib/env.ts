/**
 * Validates the server-side environment required by Auth.js.
 *
 * This module is imported by the Auth.js configuration, so a misconfigured
 * deployment fails fast with an actionable error instead of silently starting
 * with an insecure or unusable authentication setup.
 */

export type AuthEnv = {
  googleClientId: string;
  googleClientSecret: string;
  authSecret: string;
  authUrl: string;
  isProduction: boolean;
};

export class AuthEnvironmentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthEnvironmentError";
  }
}

type EnvSource = Record<string, string | undefined>;

function readRequired(source: EnvSource, name: string): string {
  const value = source[name]?.trim();

  if (!value) {
    throw new AuthEnvironmentError(
      `Missing required environment variable: ${name}. See .env.example and docs/authentication.md.`,
    );
  }

  return value;
}

function readAuthUrl(source: EnvSource, isProduction: boolean): string {
  const value = readRequired(source, "AUTH_URL");

  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new AuthEnvironmentError(
      "AUTH_URL must be a valid absolute URL, for example http://localhost:3000.",
    );
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new AuthEnvironmentError("AUTH_URL must use the http or https protocol.");
  }

  if (url.pathname !== "/" && url.pathname !== "") {
    throw new AuthEnvironmentError(
      "AUTH_URL must be an origin without a path, for example https://app.example.com.",
    );
  }

  const isLocalHost =
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "::1";

  if (isProduction && url.protocol !== "https:" && !isLocalHost) {
    throw new AuthEnvironmentError(
      "AUTH_URL must use https in production so Auth.js can issue secure cookies.",
    );
  }

  return url.origin;
}

/**
 * Reads and validates all environment variables needed for Google OAuth.
 *
 * Passing an explicit source keeps the validator easy to test and makes it
 * possible to reuse the same validation in scripts or tests.
 */
export function getAuthEnv(source: EnvSource = process.env): AuthEnv {
  const authSecret = readRequired(source, "AUTH_SECRET");

  if (authSecret.length < 32) {
    throw new AuthEnvironmentError(
      "AUTH_SECRET must be at least 32 characters long. Generate one with: openssl rand -base64 32",
    );
  }

  const isProduction = source.NODE_ENV === "production";

  return {
    googleClientId: readRequired(source, "GOOGLE_CLIENT_ID"),
    googleClientSecret: readRequired(source, "GOOGLE_CLIENT_SECRET"),
    authSecret,
    authUrl: readAuthUrl(source, isProduction),
    isProduction,
  };
}
