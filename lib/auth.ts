import NextAuth from "next-auth";

import { createAuthConfig } from "./auth-config";
import { getAuthEnv } from "./env";

const authEnv = getAuthEnv();

export const { handlers, auth, signIn, signOut } = NextAuth(
  createAuthConfig(authEnv),
);
