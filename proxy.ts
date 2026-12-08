import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { getRouteRedirect } from "@/lib/route-access";

/**
 * Optimistic route protection.
 *
 * The proxy reads the Auth.js session and redirects obvious anonymous or
 * already-authenticated requests. It is not the only protection: protected
 * pages and server actions call `requireSession()` as well.
 */
const proxy = auth((request) => {
  const destination = getRouteRedirect({
    pathname: request.nextUrl.pathname,
    search: request.nextUrl.search,
    isAuthenticated: Boolean(request.auth?.user),
  });

  if (destination) {
    return NextResponse.redirect(new URL(destination, request.nextUrl));
  }

  return NextResponse.next();
});

export default proxy;

export const config = {
  // Skip Auth.js endpoints, Next.js internals, and static files. API route
  // handlers must perform their own authentication checks.
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
