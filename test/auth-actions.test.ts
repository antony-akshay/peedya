import { beforeEach, describe, expect, it, vi } from "vitest";

const { signInMock, signOutMock, unstableRethrowMock } = vi.hoisted(() => ({
  signInMock: vi.fn(),
  signOutMock: vi.fn(),
  // Mirror Next.js: only rethrow internal control-flow signals.
  unstableRethrowMock: vi.fn((error: unknown) => {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      typeof (error as { digest?: unknown }).digest === "string" &&
      (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
    ) {
      throw error;
    }
  }),
}));

vi.mock("@/lib/auth", () => ({
  signIn: signInMock,
  signOut: signOutMock,
}));

vi.mock("next/navigation", () => ({
  unstable_rethrow: unstableRethrowMock,
}));

import { signInWithGoogle, signOutAction } from "@/lib/actions/auth";

function formData(values: Record<string, string>): FormData {
  const data = new FormData();

  for (const [key, value] of Object.entries(values)) {
    data.set(key, value);
  }

  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("signInWithGoogle", () => {
  it("starts Google sign-in with a safe redirect target", async () => {
    signInMock.mockResolvedValue(undefined);

    const state = await signInWithGoogle(
      undefined,
      formData({ redirectTo: "/dashboard/settings" }),
    );

    expect(signInMock).toHaveBeenCalledWith("google", {
      redirectTo: "/dashboard/settings",
    });
    expect(state).toBeUndefined();
  });

  it("replaces unsafe redirect targets with the default destination", async () => {
    signInMock.mockResolvedValue(undefined);

    await signInWithGoogle(
      undefined,
      formData({ redirectTo: "https://evil.example/phish" }),
    );

    expect(signInMock).toHaveBeenCalledWith("google", {
      redirectTo: "/dashboard",
    });
  });

  it("returns a safe message when sign-in fails", async () => {
    signInMock.mockRejectedValue(new Error("raw provider failure"));

    const state = await signInWithGoogle(undefined, formData({}));

    expect(state).toEqual({
      error: "Something went wrong while signing in. Please try again.",
    });
  });

  it("returns a mapped message for known auth errors", async () => {
    signInMock.mockRejectedValue({ type: "AccessDenied" });

    const state = await signInWithGoogle(undefined, formData({}));

    expect(state).toEqual({
      error: "Google sign-in was cancelled or access was denied.",
    });
  });

  it("lets Next.js redirect signals pass through", async () => {
    const redirectSignal = {
      digest: "NEXT_REDIRECT;push;/dashboard;307;",
    };
    signInMock.mockRejectedValue(redirectSignal);

    await expect(
      signInWithGoogle(undefined, formData({})),
    ).rejects.toBe(redirectSignal);

    expect(unstableRethrowMock).toHaveBeenCalledWith(redirectSignal);
  });
});

describe("signOutAction", () => {
  it("signs out and returns to the login page", async () => {
    signOutMock.mockResolvedValue(undefined);

    const state = await signOutAction(undefined, formData({}));

    expect(signOutMock).toHaveBeenCalledWith({ redirectTo: "/login" });
    expect(state).toBeUndefined();
  });

  it("returns a safe message when sign-out fails", async () => {
    signOutMock.mockRejectedValue(new Error("raw sign-out failure"));

    const state = await signOutAction(undefined, formData({}));

    expect(state).toEqual({
      error: "We couldn't sign you out. Please try again.",
    });
  });
});
