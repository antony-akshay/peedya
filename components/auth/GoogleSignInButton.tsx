"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { GoogleLogo } from "@/components/auth/GoogleLogo";
import {
  signInWithGoogle,
  type AuthFormState,
} from "@/lib/actions/auth";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-zinc-200 bg-white px-5 text-sm font-semibold text-zinc-800 shadow-sm transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 dark:focus-visible:ring-offset-zinc-950"
    >
      {pending ? (
        <svg
          className="h-5 w-5 animate-spin text-zinc-500 dark:text-zinc-400"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z"
          />
        </svg>
      ) : (
        <GoogleLogo />
      )}
      {pending ? "Connecting to Google…" : "Continue with Google"}
    </button>
  );
}

type GoogleSignInButtonProps = {
  redirectTo: string;
  initialError?: string;
};

export function GoogleSignInButton({
  redirectTo,
  initialError,
}: GoogleSignInButtonProps) {
  const initialState: AuthFormState = initialError
    ? { error: initialError }
    : undefined;
  const [state, formAction] = useActionState(
    signInWithGoogle,
    initialState,
  );

  return (
    <div className="space-y-4">
      <form action={formAction}>
        <input type="hidden" name="redirectTo" value={redirectTo} />
        <SubmitButton />
      </form>

      <div className="min-h-5" aria-live="polite">
        {state?.error ? (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
          >
            {state.error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
