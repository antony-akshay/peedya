import { DASHBOARD_PATH, LOGIN_PATH } from "./redirects";

const PROTECTED_PREFIXES = ["/dashboard"] as const;
const AUTH_ENTRY_PREFIXES = ["/login"] as const;

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix));
}

export function isAuthEntryPath(pathname: string): boolean {
  return AUTH_ENTRY_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix));
}

export type RouteAccessInput = {
  pathname: string;
  search?: string;
  isAuthenticated: boolean;
};

/**
 * Returns the destination for an optimistic route redirect, or `null` when the
 * request should continue.
 *
 * This is intentionally pure so proxy behaviour can be tested without a live
 * OAuth session. It is only an optimistic check: server components and actions
 * verify the session again through `requireSession()`.
 */
export function getRouteRedirect({
  pathname,
  search = "",
  isAuthenticated,
}: RouteAccessInput): string | null {
  if (!isAuthenticated && isProtectedPath(pathname)) {
    const requestedPath = `${pathname}${search}`;

    return `${LOGIN_PATH}?redirectTo=${encodeURIComponent(requestedPath)}`;
  }

  if (isAuthenticated && isAuthEntryPath(pathname)) {
    return DASHBOARD_PATH;
  }

  return null;
}
