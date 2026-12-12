// Shared by the server and browser Sentry setup (instrumentation*.ts).
//
// This SDK version collects cookies, headers, query strings, request
// bodies and user info by default. For this app that would mean session
// cookies, password-reset tokens (?token=…), and patients' names, emails,
// phone numbers and chat messages ending up in a third-party dashboard —
// so every category is switched off. A stack trace and the route are
// enough to find and fix an error.
import type { BrowserOptions } from "@sentry/nextjs";

export const sentryPrivacyOptions: Pick<BrowserOptions, "tracesSampleRate" | "dataCollection"> = {
  tracesSampleRate: 0,
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    httpBodies: [],
    urlQueryParams: false,
    databaseQueryData: false,
    genAI: { inputs: false, outputs: false },
  },
};
