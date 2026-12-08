import { describe, expect, it } from "vitest";

import {
  getRouteRedirect,
  isAuthEntryPath,
  isProtectedPath,
} from "@/lib/route-access";

describe("path classification", () => {
  it("treats the dashboard and its descendants as protected", () => {
    expect(isProtectedPath("/dashboard")).toBe(true);
    expect(isProtectedPath("/dashboard/settings")).toBe(true);
  });

  it("does not protect prefixes that only share a string", () => {
    expect(isProtectedPath("/dashboardish")).toBe(false);
  });

  it("treats the login route as an auth entry route", () => {
    expect(isAuthEntryPath("/login")).toBe(true);
    expect(isAuthEntryPath("/login/verify")).toBe(true);
    expect(isAuthEntryPath("/loginish")).toBe(false);
  });
});

describe("getRouteRedirect", () => {
  it("sends anonymous visitors from protected routes to login", () => {
    expect(
      getRouteRedirect({
        pathname: "/dashboard/settings",
        search: "?tab=profile",
        isAuthenticated: false,
      }),
    ).toBe("/login?redirectTo=%2Fdashboard%2Fsettings%3Ftab%3Dprofile");
  });

  it("does not redirect anonymous visitors away from public routes", () => {
    expect(
      getRouteRedirect({ pathname: "/", isAuthenticated: false }),
    ).toBeNull();
  });

  it("lets authenticated visitors through protected routes", () => {
    expect(
      getRouteRedirect({
        pathname: "/dashboard/settings",
        isAuthenticated: true,
      }),
    ).toBeNull();
  });

  it("sends authenticated visitors away from the login page", () => {
    expect(
      getRouteRedirect({ pathname: "/login", isAuthenticated: true }),
    ).toBe("/dashboard");
  });

  it("lets anonymous visitors reach the login page", () => {
    expect(
      getRouteRedirect({ pathname: "/login", isAuthenticated: false }),
    ).toBeNull();
  });
});
