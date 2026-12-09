import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { auth } from "./auth";

/**
 * Reads the current session on the server.
 *
 * `cache` deduplicates the session read within a single render pass. Outside a
 * render pass (for example in a Server Action) it simply executes normally.
 */
export const getSession = cache(() => auth());

/**
 * Server-side guard for protected data and mutations.
 *
 * This must be called close to the data or action being protected. The proxy
 * only performs an optimistic redirect and is not a substitute for this check.
 */
export async function requireSession() {
  const session = await getSession();

  if (!session?.user) {
    redirect("/login");
  }

  return session;
}

export type CurrentUser = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
};

/**
 * Returns a deliberately narrow user object. Provider tokens and other raw
 * session fields never leave the server.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getSession();

  if (!session?.user) {
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name ?? null,
    email: session.user.email ?? null,
    image: session.user.image ?? null,
  };
}
