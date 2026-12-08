# Peedya

Peedya is a restaurant management workspace: floor plans, reservations, orders,
and billing brought together in one calm interface. This repository is the
Next.js application shell, starting with production-conscious Google
authentication.

## Stack

- Next.js 16 (App Router, Server Actions, Cache Components)
- React 19
- TypeScript
- Tailwind CSS 4
- Auth.js / NextAuth v5 with the Google provider
- Vitest for unit tests

## Getting started

```bash
bun install
cp .env.example .env.local
```

Fill in the four values in `.env.local`:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `AUTH_SECRET` (`openssl rand -base64 32`)
- `AUTH_URL` (`http://localhost:3000` in development)

Then start the dev server:

```bash
bun dev
```

Open <http://localhost:3000>. Signed-out visitors are redirected to `/login`,
where they sign in with Google. After signing in they land on `/dashboard`.

For the full Google Cloud Console setup, including the exact callback URI, see
[`docs/authentication.md`](docs/authentication.md).

## Scripts

```bash
bun dev           # development server
bun build         # production build
bun start         # run the production build
bun lint          # ESLint
bun run typecheck # tsc --noEmit
bun run test      # Vitest (single run)
bun run test:watch
```

`bun run build` requires the four auth environment variables to be present.

## What exists today

- Google OAuth sign-in and sign-out with secure, HTTP-only JWT sessions
- `/login` with loading and error states
- Protected `/dashboard` and `/dashboard/settings`
- Placeholder dashboard modules for future restaurant features
- Narrow user profile display (name, email, Google profile photo)
- Unit tests for auth configuration, redirect safety, route protection, server
  actions, error mapping, and the session guard

There is no database yet. Session and account persistence decisions are
documented in [`docs/authentication.md`](docs/authentication.md).
