export const DASHBOARD_PATH = "/dashboard";
export const LOGIN_PATH = "/login";
export const DEFAULT_AUTH_REDIRECT = DASHBOARD_PATH;

const INVALID_PATH_CHARACTERS = /[\u0000-\u001f\u007f\\]/;
const ENCODED_BACKSLASH = /%5c/i;

/**
 * Normalizes a user-supplied redirect target to a same-origin path.
 *
 * Only relative paths are accepted. Protocol-relative URLs (`//evil.com`),
 * absolute URLs, backslashes, and control characters are rejected to prevent
 * open redirects.
 */
export function safeRedirectPath(
  value: unknown,
  fallback: string = DEFAULT_AUTH_REDIRECT,
): string {
  if (typeof value !== "string") {
    return fallback;
  }

  const candidate = value.trim();

  if (
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    INVALID_PATH_CHARACTERS.test(candidate) ||
    ENCODED_BACKSLASH.test(candidate)
  ) {
    return fallback;
  }

  try {
    const url = new URL(candidate, "http://auth.local");

    if (url.origin !== "http://auth.local") {
      return fallback;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

/**
 * Resolves a redirect target against a trusted base URL and refuses to leave
 * the application's origin. Auth.js calls its `redirect` callback with an
 * already resolved URL, so this is the last line of defence for that flow.
 */
export function safeRedirectUrl(
  value: unknown,
  baseUrl: string,
  fallback: string = DEFAULT_AUTH_REDIRECT,
): string {
  try {
    const base = new URL(baseUrl);

    if (typeof value !== "string") {
      return new URL(fallback, base).toString();
    }

    if (
      INVALID_PATH_CHARACTERS.test(value) ||
      ENCODED_BACKSLASH.test(value)
    ) {
      return new URL(fallback, base).toString();
    }

    const target = new URL(value, base);

    if (target.origin !== base.origin) {
      return new URL(fallback, base).toString();
    }

    return target.toString();
  } catch {
    try {
      return new URL(fallback, baseUrl).toString();
    } catch {
      return fallback;
    }
  }
}
