// Provide deterministic server environment for modules that read process.env
// at import time (for example `lib/auth.ts`). Individual tests can still pass
// an explicit source to the validator.
const FALLBACK_ENV = {
  GOOGLE_CLIENT_ID: "test-google-client-id",
  GOOGLE_CLIENT_SECRET: "test-google-client-secret",
  AUTH_SECRET: "test-auth-secret-that-is-at-least-32-characters",
  AUTH_URL: "http://localhost:3000",
} as const;

for (const [key, value] of Object.entries(FALLBACK_ENV)) {
  if (!process.env[key]) {
    process.env[key] = value;
  }
}
