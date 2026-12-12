import type { Instrumentation } from "next";
import { sentryPrivacyOptions } from "@/lib/sentry-options";

// Production error monitoring (Sentry), switched on only when SENTRY_DSN
// is set — with no DSN nothing is loaded and nothing is sent, so local
// development, CI and forks behave exactly as before.
//
// onRequestError is Next.js' own hook for errors thrown while handling a
// request (route handlers, server components, server actions). Today
// those only reach the Vercel function logs, which nobody watches and
// which roll over; Sentry groups them, keeps them, and can email on new
// ones.
const dsn = process.env.SENTRY_DSN;

export async function register() {
  if (!dsn) return;
  if (process.env.NEXT_RUNTIME === "nodejs" || process.env.NEXT_RUNTIME === "edge") {
    const Sentry = await import("@sentry/nextjs");
    Sentry.init({
      dsn,
      environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
      ...sentryPrivacyOptions,
    });
  }
}

export const onRequestError: Instrumentation.onRequestError = async (...args) => {
  if (!dsn) return;
  const Sentry = await import("@sentry/nextjs");
  Sentry.captureRequestError(...args);
};
