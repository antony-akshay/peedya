import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { BrandMark } from "@/components/brand/BrandMark";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { auth } from "@/lib/auth";
import {
  DASHBOARD_PATH,
  DEFAULT_AUTH_REDIRECT,
  safeRedirectPath,
} from "@/lib/redirects";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Peedya with your Google account.",
};

// Reading the session is request-time work. Opt this route out of instant
// navigation validation so the server can decide whether to redirect.
export const instant = false;

type LoginPageProps = {
  searchParams: Promise<{
    error?: string | string[];
    redirectTo?: string | string[];
  }>;
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const redirectTo = safeRedirectPath(
    first(params.redirectTo),
    DEFAULT_AUTH_REDIRECT,
  );
  const session = await auth();

  if (session?.user) {
    redirect(DASHBOARD_PATH);
  }

  const errorCode = first(params.error);
  const initialError = errorCode
    ? getAuthErrorMessage(errorCode)
    : undefined;

  return (
    <main className="relative flex min-h-svh flex-1 items-center justify-center overflow-hidden bg-zinc-50 px-4 py-10 sm:px-6 dark:bg-zinc-950">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(16,185,129,0.12),transparent_35%),radial-gradient(circle_at_85%_90%,rgba(245,158,11,0.1),transparent_35%)]"
      />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-xl shadow-zinc-900/5 lg:grid-cols-[0.9fr_1.1fr] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/20">
        <section className="hidden flex-col justify-between bg-emerald-950 p-10 text-emerald-50 lg:flex">
          <div className="flex items-center gap-3">
            <BrandMark className="bg-white/10 text-white shadow-none" />
            <span className="text-lg font-semibold tracking-tight">Peedya</span>
          </div>

          <div className="max-w-sm space-y-6">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-emerald-300">
              Restaurant operations
            </p>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight">
              Run the floor,
              <br />
              not the busywork.
            </h1>
            <p className="text-base leading-7 text-emerald-100/75">
              Floor plans, reservations, orders, and billing — brought together
              in one calm workspace for your team.
            </p>
          </div>

          <ul className="space-y-3 text-sm text-emerald-100/80">
            {[
              "One place for every room and table",
              "Reservations that keep service moving",
              "Orders and billing without the scramble",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-400/15 text-emerald-300">
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    className="h-3 w-3"
                    aria-hidden="true"
                  >
                    <path
                      d="m4 10 4 4 8-8"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col justify-center p-7 sm:p-12">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <BrandMark />
            <span className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-white">
              Peedya
            </span>
          </div>

          <div className="max-w-md space-y-3">
            <p className="text-sm font-medium uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400">
              Welcome back
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              Sign in to Peedya
            </h2>
            <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Use your Google account to access your restaurant workspace.
              There is no separate password to remember.
            </p>
          </div>

          <div className="mt-8 max-w-md">
            <GoogleSignInButton
              redirectTo={redirectTo}
              initialError={initialError}
            />
          </div>

          <div className="mt-8 max-w-md space-y-4 border-t border-zinc-200 pt-6 dark:border-zinc-800">
            <div className="flex items-start gap-3 text-sm text-zinc-500 dark:text-zinc-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              >
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
              <p>
                Sign-in is handled by Google OAuth. Peedya never sees or stores
                your Google password.
              </p>
            </div>
            <p className="text-xs leading-5 text-zinc-400 dark:text-zinc-500">
              By continuing, you agree to your organization&apos;s acceptable
              use and data policies.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
