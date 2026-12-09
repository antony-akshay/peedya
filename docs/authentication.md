# Authentication

Peedya uses [Auth.js](https://authjs.dev/) (NextAuth v5) with the official Google
provider. Users sign in with Google OAuth 2.0 / OpenID Connect; there are no
passwords stored by this application.

This document covers how the implementation works, how to configure Google
Cloud, which environment variables are required, and how to verify a deployment.

## How it works

```
Browser ──▶ /login ──▶ Server Action ──▶ Google consent screen
                                              │
                                              ▼
                              /api/auth/callback/google (Auth.js)
                                              │
                                              ▼
                         Encrypted, HTTP-only session cookie + /dashboard
```

- `app/login/page.tsx` is the only public entry point for signing in.
- `components/auth/GoogleSignInButton.tsx` submits a server action rather than
  calling an API route from the browser.
- `lib/actions/auth.ts` calls Auth.js `signIn("google")` / `signOut()` on the
  server.
- `app/api/auth/[...nextauth]/route.ts` exposes the Auth.js callback and session
  endpoints.
- `proxy.ts` performs optimistic route protection. Every protected page and
  layout also calls `requireSession()` so authorization never depends on the
  proxy alone.

### Session strategy

Auth.js is configured with **JWT sessions** (`lib/auth-config.ts`):

```ts
session: {
  strategy: "jwt",
  maxAge: 30 * 24 * 60 * 60, // 30 days
  updateAge: 24 * 60 * 60, // refresh at most once per day
}
```

Why JWT sessions:

- The application has no database or ORM yet, so there is nowhere to persist
  server-side sessions or OAuth accounts.
- Auth.js encrypts the session as a JWE (A256CBC-HS512) in a cookie, so the
  browser cannot read or tamper with it without `AUTH_SECRET`.
- The cookie is `HttpOnly`, `SameSite=Lax`, and `Secure` on HTTPS origins.

Trade-offs to revisit when a database is added:

- Revoking a single session requires rotating `AUTH_SECRET` (which signs out
  everyone), because there is no server-side session table.
- Account linking, refresh-token storage, and per-user audit logs need a
  database adapter.
- The cookie carries identity claims only. Provider tokens
  (`access_token`, `refresh_token`, `id_token`, `expires_at`) are removed in the
  `jwt` callback and are never written to the session.

### What the client can see

The session callback exposes only `id`, `name`, `email`, and `image`.
`getCurrentUser()` in `lib/session.ts` returns the same narrow shape and is the
only user helper intended for server components. No auth tokens are written to
`localStorage`, `sessionStorage`, or JavaScript-readable cookies.

### Route protection

`lib/route-access.ts` contains the pure rules used by `proxy.ts`:

| Request                    | Signed out              | Signed in       |
| -------------------------- | ----------------------- | --------------- |
| `/dashboard`               | `/login?redirectTo=…`   | allowed         |
| `/dashboard/settings`      | `/login?redirectTo=…`   | allowed         |
| `/login`                   | allowed                 | `/dashboard`    |
| other public routes        | allowed                 | allowed         |

`requireSession()` redirects to `/login` when no session exists. Server actions
also re-check authentication close to the operation they perform. The proxy is
a UX optimization, not the security boundary.

`redirectTo` values pass through `safeRedirectPath()` (`lib/redirects.ts`),
which only permits rooted, same-origin paths. Absolute URLs,
protocol-relative URLs (`//evil.com`), backslashes, encoded backslashes, and
control characters are rejected.

## Environment variables

Copy `.env.example` to `.env.local` (or `.env`) and fill in the values:

```bash
cp .env.example .env.local
```

| Variable               | Required | Description                                                                 |
| ---------------------- | -------- | --------------------------------------------------------------------------- |
| `GOOGLE_CLIENT_ID`     | yes      | OAuth 2.0 client ID from Google Cloud Console.                              |
| `GOOGLE_CLIENT_SECRET` | yes      | OAuth 2.0 client secret. Never expose this to the browser.                  |
| `AUTH_SECRET`          | yes      | Random string of at least 32 characters used to encrypt session cookies.     |
| `AUTH_URL`             | yes      | Public origin of the app, e.g. `http://localhost:3000` or `https://app…`.   |

Generate a secret with:

```bash
openssl rand -base64 32
```

`AUTH_URL` must be an origin with no path. In production it must use HTTPS
unless the host is `localhost`, `127.0.0.1`, or `::1`. Validation lives in
`lib/env.ts`; a misconfigured deployment fails at startup with an actionable
error instead of running with an insecure setup.

`.env*` files are gitignored. `.env.example` is the only env file committed.

## Google Cloud Console setup

1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project (for example `Peedya`).
3. Configure the OAuth consent screen:
   - **User type:** External (or Internal for a Google Workspace org).
   - **App name:** Peedya.
   - **User support email** and **developer contact** as appropriate.
   - **Scopes:** `openid`, `email`, `profile` (the defaults used by Auth.js).
   - Add test users while the app is in **Testing** mode.
4. Go to **APIs & Services → Credentials → Create credentials → OAuth client ID**.
5. Choose **Web application**.
6. Add **Authorized JavaScript origins**:
   - `http://localhost:3000` (development)
   - `https://your-domain.example` (production)
7. Add **Authorized redirect URIs**. The path is fixed by Auth.js:
   - `http://localhost:3000/api/auth/callback/google` (development)
   - `https://your-domain.example/api/auth/callback/google` (production)
8. Create the client and copy the **Client ID** and **Client secret** into
   `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

The redirect URI must match exactly, including scheme, host, port, and path.
A mismatch produces Google's `redirect_uri_mismatch` error before the callback
reaches the app.

## Running locally

```bash
bun install
cp .env.example .env.local   # fill in the four values
bun dev
```

Open <http://localhost:3000>. You will be redirected to `/login`; after Google
sign-in you land on `/dashboard`.

## Tests

```bash
bun run test          # run once
bun run test:watch    # watch mode
```

The Vitest suite (`test/`) covers:

- environment validation (`test/env.test.ts`)
- open-redirect protection (`test/redirects.test.ts`)
- protected/auth route decisions (`test/route-access.test.ts`)
- provider, JWT, session, and redirect callbacks (`test/auth-config.test.ts`)
- safe error messages (`test/auth-errors.test.ts`)
- sign-in/sign-out server actions, including Next.js redirect signals
  (`test/auth-actions.test.ts`)
- the server-side session guard (`test/session.test.ts`)

Tests never contact Google. Auth.js and Next.js navigation are mocked, and the
suite supplies dummy environment variables in `test/setup.ts`.

## Production checklist

- [ ] Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `AUTH_SECRET`, and
      `AUTH_URL` in the hosting provider's environment settings.
- [ ] Set `AUTH_URL` to the public HTTPS origin (no trailing path).
- [ ] Add the production callback URI to the Google OAuth client.
- [ ] Use a different `AUTH_SECRET` per environment (never reuse the dev one).
- [ ] Confirm cookies are `Secure` (automatic for HTTPS origins).
- [ ] Verify `/dashboard` redirects to `/login` in a private window.
- [ ] Verify `/login` redirects to `/dashboard` when already signed in.
- [ ] Verify the profile image loads (host allow-listed in `next.config.ts`).
- [ ] Verify **Sign out** clears the session and returns to `/login`.
- [ ] Rotate the Google client secret if it was ever committed or shared.

## Troubleshooting

| Symptom                                   | Likely cause / fix                                                                 |
| ----------------------------------------- | ---------------------------------------------------------------------------------- |
| `redirect_uri_mismatch`                   | Redirect URI in Google Cloud does not exactly match `AUTH_URL` + callback path.     |
| `Configuration` / `MissingSecret` message | `AUTH_SECRET`, client ID, or client secret missing or too short; see server logs.   |
| Sign-in loops back to `/login`            | `AUTH_URL` points at the wrong origin, or cookies are blocked/not `Secure`.         |
| Profile image does not render             | A non-Google image host is not listed in `images.remotePatterns`.                   |
| `UntrustedHost` error                     | `AUTH_URL` is missing or does not match the host serving the request.               |

## Adding a database later

When Peedya gains a database, add an Auth.js adapter and switch the session
strategy to `"database"`. Keep `requireSession()` and the server-side checks
where they are; only the storage details change. Revisit provider token storage
at that point if features such as calendar sync need Google API access.
