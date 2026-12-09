import Link from "next/link";

import { SignOutButton } from "@/components/auth/SignOutButton";
import { UserAvatar } from "@/components/dashboard/UserAvatar";
import { requireSession } from "@/lib/session";

export const instant = false;

const MODULES = [
  {
    title: "Floor plans",
    description: "Map rooms, tables, and seats for every service area.",
    icon: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
  },
  {
    title: "Reservations",
    description: "Keep the book organized and service running smoothly.",
    icon: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
      </>
    ),
  },
  {
    title: "Orders",
    description: "Track tables, courses, and kitchen hand-offs in one flow.",
    icon: (
      <>
        <path d="M6 3v8a2 2 0 0 0 4 0V3M8 11v10" />
        <path d="M17 3c-1.7 1.6-2.5 4-2.5 6.5 0 2 .8 3.5 2.5 3.5s2.5-1.5 2.5-3.5C19.5 7 18.7 4.6 17 3ZM17 13v8" />
      </>
    ),
  },
  {
    title: "Billing & reporting",
    description: "Close the day with clear totals and useful insights.",
    icon: (
      <>
        <path d="M4 19V5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2Z" />
        <path d="M8 7h7M8 11h7M8 15h4" />
      </>
    ),
  },
];

export default async function DashboardPage() {
  const session = await requireSession();
  const user = session.user;
  const firstName = user.name?.trim().split(/\s+/)[0] ?? "there";

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/10 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-400/10">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Signed in with Google
            </span>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
              Welcome back, {firstName}.
            </h1>
            <p className="max-w-xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Your workspace is ready. Floor plans, reservations, orders, and
              billing will appear here as we build out the restaurant tools.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/40">
            <div className="flex items-center gap-3">
              <UserAvatar
                name={user.name ?? null}
                email={user.email}
                image={user.image ?? null}
                className="h-12 w-12"
              />
              <div className="min-w-0">
                <p className="truncate font-medium text-zinc-950 dark:text-white">
                  {user.name ?? "Peedya user"}
                </p>
                <p className="truncate text-sm text-zinc-500 dark:text-zinc-400">
                  {user.email ?? "No email available"}
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <Link
                href="/dashboard/settings"
                className="text-sm font-medium text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400"
              >
                Account settings
              </Link>
              <SignOutButton />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="workspace-heading" className="space-y-4">
        <div>
          <h2
            id="workspace-heading"
            className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-white"
          >
            Your workspace
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            These modules are placeholders for the next phase of the
            application.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {MODULES.map((module) => (
            <article
              key={module.title}
              className="rounded-xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    {module.icon}
                  </svg>
                </span>
                <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                  Coming soon
                </span>
              </div>
              <h3 className="mt-4 font-medium text-zinc-950 dark:text-white">
                {module.title}
              </h3>
              <p className="mt-1 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                {module.description}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
