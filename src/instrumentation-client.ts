// Browser-side half of the error monitoring in instrumentation.ts: catches
// errors thrown in the patient's browser (a crashed booking form, a chat
// widget bug) that the server never sees. Off unless
// NEXT_PUBLIC_SENTRY_DSN is set; the CSP in lib/csp.ts allows reports to
// that DSN's host only when it is.
import * as Sentry from "@sentry/nextjs";
import { sentryPrivacyOptions } from "@/lib/sentry-options";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    ...sentryPrivacyOptions,
  });
}
