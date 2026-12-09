import type { Metadata } from "next";

import { SignOutButton } from "@/components/auth/SignOutButton";
import { GoogleLogo } from "@/components/auth/GoogleLogo";
import { UserAvatar } from "@/components/dashboard/UserAvatar";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Settings",
};

export const instant = false;

export default async function SettingsPage() {
  const session = await requireSession();
  const user = session.user;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          Account settings
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Your profile comes from the Google account used to sign in.
        </p>
      </div>

      <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="border-b border-zinc-200/80 p-6 dark:border-zinc-800">
          <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
            Profile
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            To change your name or photo, update your Google account.
          </p>
        </div>

        <div className="space-y-6 p-6">
          <div className="flex items-center gap-4">
            <UserAvatar
              name={user.name ?? null}
              email={user.email}
              image={user.image ?? null}
              className="h-16 w-16"
            />
            <div className="min-w-0">
              <p className="truncate text-lg font-medium text-zinc-950 dark:text-white">
                {user.name ?? "Peedya user"}
              </p>
              <p className="truncate text-sm text-zinc-500 dark:text-zinc-400">
                {user.email ?? "No email available"}
              </p>
            </div>
          </div>

          <dl className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <dt className="text-sm text-zinc-500 dark:text-zinc-400">
                Display name
              </dt>
              <dd className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {user.name ?? "Not provided"}
              </dd>
            </div>
            <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <dt className="text-sm text-zinc-500 dark:text-zinc-400">
                Email address
              </dt>
              <dd className="break-all text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {user.email ?? "Not provided"}
              </dd>
            </div>
            <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <dt className="text-sm text-zinc-500 dark:text-zinc-400">
                Sign-in method
              </dt>
              <dd className="flex items-center gap-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                <GoogleLogo className="h-4 w-4" />
                Google
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
          Session
        </h2>
        <p className="mt-1 max-w-xl text-sm leading-6 text-zinc-500 dark:text-zinc-400">
          You are signed in with a secure, HTTP-only session cookie. Signing out
          removes the session from this browser.
        </p>
        <div className="mt-4">
          <SignOutButton />
        </div>
      </section>
    </div>
  );
}
