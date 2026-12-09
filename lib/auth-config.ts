import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

import type { AuthEnv } from "./env";
import { safeRedirectUrl } from "./redirects";

/**
 * Builds the Auth.js configuration.
 *
 * The config is created from an explicit environment object so it can be
 * validated and tested without starting a Next.js server.
 */
export function createAuthConfig(env: AuthEnv): NextAuthConfig {
  return {
    secret: env.authSecret,
    // No adapter is configured, so Auth.js uses encrypted, HTTP-only JWT
    // session cookies. Database-backed users can be added later by providing
    // an adapter and switching the session strategy.
    session: {
      strategy: "jwt",
      maxAge: 30 * 24 * 60 * 60,
      updateAge: 24 * 60 * 60,
    },
    pages: {
      signIn: "/login",
      error: "/login",
    },
    providers: [
      Google({
        clientId: env.googleClientId,
        clientSecret: env.googleClientSecret,
        // State protects the callback from CSRF, PKCE protects the
        // authorization-code exchange. Both are supported by Google.
        checks: ["pkce", "state"],
        // Never link a Google account to an existing account with the same
        // email address automatically.
        allowDangerousEmailAccountLinking: false,
        authorization: {
          params: {
            prompt: "select_account",
            response_type: "code",
            scope: "openid email profile",
          },
        },
      }),
    ],
    callbacks: {
      async signIn({ account, profile }) {
        if (account?.provider === "google") {
          const googleProfile = profile as
            | { email_verified?: boolean }
            | undefined;

          // Google normally returns a verified email. Reject the rare
          // unverified case rather than trusting an unverified identity.
          return googleProfile?.email_verified !== false;
        }

        return true;
      },
      async jwt({ token, user }) {
        if (user) {
          token.id = user.id ?? token.sub;
          token.name = user.name ?? token.name;
          token.email = user.email ?? token.email;
          token.picture = user.image ?? token.picture;
        }

        // Only identity claims are needed in the encrypted session cookie.
        // Do not persist OAuth credentials or provider tokens.
        delete token.access_token;
        delete token.refresh_token;
        delete token.id_token;
        delete token.expires_at;

        return token;
      },
      async session({ session, token }) {
        if (session.user) {
          const userId =
            typeof token.id === "string" ? token.id : token.sub ?? "";

          session.user.id = userId;
          session.user.name =
            typeof token.name === "string" ? token.name : session.user.name;
          session.user.email =
            typeof token.email === "string" ? token.email : session.user.email;
          session.user.image =
            typeof token.picture === "string"
              ? token.picture
              : session.user.image;
        }

        return session;
      },
      async redirect({ url, baseUrl }) {
        // Auth.js calls this for callback URLs and sign-out redirects. Keep
        // every redirect on this application's origin.
        return safeRedirectUrl(url, baseUrl);
      },
    },
  };
}
