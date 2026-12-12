// Builds the Content-Security-Policy for a page response, following the
// nonce-based setup in Next.js' own CSP guide. Every request gets a fresh
// random nonce; Next.js reads it from this header while rendering and puts
// it on its own scripts, so only scripts this server emitted for this
// exact response can run. An injected <script> (the usual XSS payload)
// has no way to know the nonce and is refused by the browser.
//
// What else this allows, and why:
// - connect-src 'self': the chat, booking and login all call our own API
//   (plus the Sentry ingest host, only when error monitoring is on).
// - img-src data:/blob: inline icons and images; no third-party images.
// - Stripe Checkout and Google sign-in are full-page navigations to their
//   own sites, which CSP doesn't restrict, so neither needs an entry here.
// - In development only, React needs 'unsafe-eval' for its error overlay
//   and inline styles for the dev tools.
// The Sentry ingest host error reports go to, taken from the public DSN
// (https://<key>@<host>/<project>) — null when monitoring is off or the
// DSN is malformed, in which case nothing extra is allowed.
export function sentryReportOrigin(dsn: string | undefined): string | null {
  if (!dsn) return null;
  try {
    return new URL(dsn).origin;
  } catch {
    return null;
  }
}

export function buildContentSecurityPolicy(
  nonce: string,
  isDev: boolean,
  reportOrigin: string | null = null,
): string {
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' ${isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "img-src 'self' blob: data:",
    "font-src 'self'",
    `connect-src 'self'${reportOrigin ? ` ${reportOrigin}` : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ];
  return directives.join("; ");
}

export function generateNonce(): string {
  return Buffer.from(crypto.randomUUID()).toString("base64");
}
