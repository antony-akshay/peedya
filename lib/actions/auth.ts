"use server";

import { unstable_rethrow } from "next/navigation";

import {
  DEFAULT_SIGN_OUT_ERROR_MESSAGE,
  getAuthErrorMessage,
} from "@/lib/auth-errors";
import { signIn, signOut } from "@/lib/auth";
import {
  DEFAULT_AUTH_REDIRECT,
  LOGIN_PATH,
  safeRedirectPath,
} from "@/lib/redirects";

export type AuthFormState = { error?: string } | undefined;

export async function signInWithGoogle(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const redirectTo = safeRedirectPath(
    formData.get("redirectTo"),
    DEFAULT_AUTH_REDIRECT,
  );

  try {
    await signIn("google", { redirectTo });
  } catch (error) {
    // Auth.js performs a successful sign-in by throwing Next.js' redirect
    // signal. Let framework redirects pass through untouched.
    unstable_rethrow(error);

    return { error: getAuthErrorMessage(error) };
  }
}

export async function signOutAction(
  _previousState: AuthFormState,
  _formData: FormData,
): Promise<AuthFormState> {
  try {
    await signOut({ redirectTo: LOGIN_PATH });
  } catch (error) {
    unstable_rethrow(error);

    return { error: getAuthErrorMessage(error, DEFAULT_SIGN_OUT_ERROR_MESSAGE) };
  }
}
