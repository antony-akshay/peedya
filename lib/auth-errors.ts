const AUTH_ERROR_MESSAGES: Record<string, string> = {
  AccessDenied: "Google sign-in was cancelled or access was denied.",
  OAuthAccountNotLinked:
    "This email is already linked to another sign-in method. Use the original method to continue.",
  AccountNotLinked:
    "This email is already linked to another sign-in method. Use the original method to continue.",
  OAuthCallbackError:
    "We couldn't complete the Google sign-in. Please try again.",
  OAuthSignInError: "We couldn't start Google sign-in. Please try again.",
  CallbackRouteError:
    "We couldn't complete the Google sign-in. Please try again.",
  InvalidCheck: "Your sign-in request expired. Please try again.",
  InvalidCallbackUrl: "The sign-in request had an invalid return address.",
  Verification: "This sign-in link is no longer valid. Please try again.",
  SessionTokenError: "Your session has expired. Please sign in again.",
  JWTSessionError: "Your session is no longer valid. Please sign in again.",
  Configuration:
    "Authentication is not configured correctly. Please contact your administrator.",
  MissingSecret:
    "Authentication is not configured correctly. Please contact your administrator.",
  UntrustedHost:
    "Authentication is not configured correctly. Please contact your administrator.",
  MissingCSRF:
    "Your sign-in request could not be verified. Please refresh the page and try again.",
  SignOutError: "We couldn't sign you out. Please try again.",
};

const DEFAULT_AUTH_ERROR_MESSAGE =
  "Something went wrong while signing in. Please try again.";

export const DEFAULT_SIGN_OUT_ERROR_MESSAGE =
  "We couldn't sign you out. Please try again.";

function getErrorCode(error: unknown): string | undefined {
  if (typeof error === "string") {
    return error;
  }

  if (error && typeof error === "object") {
    const candidate = error as { type?: unknown; name?: unknown };

    if (typeof candidate.type === "string") {
      return candidate.type;
    }

    if (typeof candidate.name === "string" && candidate.name !== "Error") {
      return candidate.name;
    }
  }

  return undefined;
}

/**
 * Converts an Auth.js error (or an `?error=` query value) into a safe,
 * user-facing message.
 *
 * Raw error messages are deliberately not surfaced: they can contain provider
 * details, URLs, or other implementation information that should stay on the
 * server.
 */
export function getAuthErrorMessage(
  error: unknown,
  fallback: string = DEFAULT_AUTH_ERROR_MESSAGE,
): string {
  const code = getErrorCode(error);

  if (!code) {
    return fallback;
  }

  return AUTH_ERROR_MESSAGES[code] ?? fallback;
}
