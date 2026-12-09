import type { Metadata } from "next";
import Link from "next/link";

import { BrandMark } from "@/components/brand/BrandMark";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { UserAvatar } from "@/components/dashboard/UserAvatar";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s · Peedya",
  },
};

// Session checks are request-time work. Allow the route to block briefly on
// the server rather than streaming an unauthenticated shell.
export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The layout renders the user shell. Individual pages repeat this check so
  // they remain protected even if the layout is cached or reused.
  const session = await requireSession();
  const user = session.user;

  return (
    <div className="flex min-h-svh flex-1 flex-col bg-zinc-50 dark:bg-zinc-950">
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
            >
              <BrandMark className="h-9 w-9 rounded-xl" />
              <span className="text-base font-semibold tracking-tight text-zinc-950 dark:text-white">
                Peedya
              </span>
            </Link>

            <div className="hidden md:block">
              <DashboardNav />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2.5 sm:flex">
              <UserAvatar
                name={user.name ?? null}
                email={user.email}
                image={user.image ?? null}
                className="h-9 w-9"
              />
              <div className="hidden min-w-0 leading-tight lg:block">
                <p className="max-w-40 truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {user.name ?? "Signed in"}
                </p>
                <p className="max-w-48 truncate text-xs text-zinc-500 dark:text-zinc-400">
                  {user.email ?? ""}
                </p>
              </div>
            </div>
            <SignOutButton />
          </div>
        </div>

        <div className="border-t border-zinc-100 px-4 py-2 md:hidden dark:border-zinc-900">
          <DashboardNav />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>

      <footer className="border-t border-zinc-200/70 py-5 dark:border-zinc-800">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:text-zinc-500">
          <p>Peedya restaurant management</p>
          <p>Authentication secured with Google OAuth.</p>
        </div>
      </footer>
    </div>
  );
}
