import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, redirectMock } = vi.hoisted(() => ({
  authMock: vi.fn(),
  redirectMock: vi.fn((path: string) => {
    throw new Error(`REDIRECT:${path}`);
  }),
}));

vi.mock("@/lib/auth", () => ({
  auth: authMock,
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

beforeEach(() => {
  vi.resetModules();
  authMock.mockReset();
  redirectMock.mockClear();
});

describe("requireSession", () => {
  it("redirects anonymous visitors to login", async () => {
    authMock.mockResolvedValue(null);
    const { requireSession } = await import("@/lib/session");

    await expect(requireSession()).rejects.toThrow("REDIRECT:/login");
    expect(redirectMock).toHaveBeenCalledWith("/login");
  });

  it("returns the session for authenticated visitors", async () => {
    const session = {
      user: { id: "user-1", name: "Ada", email: "ada@example.com" },
      expires: "2099-01-01",
    };
    authMock.mockResolvedValue(session);
    const { requireSession } = await import("@/lib/session");

    await expect(requireSession()).resolves.toBe(session);
    expect(redirectMock).not.toHaveBeenCalled();
  });
});

describe("getCurrentUser", () => {
  it("returns null for anonymous visitors", async () => {
    authMock.mockResolvedValue(null);
    const { getCurrentUser } = await import("@/lib/session");

    await expect(getCurrentUser()).resolves.toBeNull();
  });

  it("returns only the narrow identity fields", async () => {
    authMock.mockResolvedValue({
      user: {
        id: "user-1",
        name: "Ada Lovelace",
        email: "ada@example.com",
        image: "https://lh3.googleusercontent.com/photo",
        access_token: "must-not-leak",
      },
      expires: "2099-01-01",
    });
    const { getCurrentUser } = await import("@/lib/session");

    await expect(getCurrentUser()).resolves.toEqual({
      id: "user-1",
      name: "Ada Lovelace",
      email: "ada@example.com",
      image: "https://lh3.googleusercontent.com/photo",
    });
  });

  it("normalizes missing optional profile fields to null", async () => {
    authMock.mockResolvedValue({
      user: { id: "user-1" },
      expires: "2099-01-01",
    });
    const { getCurrentUser } = await import("@/lib/session");

    await expect(getCurrentUser()).resolves.toEqual({
      id: "user-1",
      name: null,
      email: null,
      image: null,
    });
  });
});
