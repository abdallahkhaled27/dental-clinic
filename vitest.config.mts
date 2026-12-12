import { defineConfig } from "vitest/config";

// Unit tests only, in Node — no jsdom/React. Pure rules live next to
// their code in src/lib; tests of route handlers and money/auth paths
// (Stripe webhook, cancellation refunds, Google account linking) live in
// src/test and mock Prisma, Stripe and next/headers with vi.mock, so they
// run without a database. Real end-to-end flows are the Playwright suite.
export default defineConfig({
  resolve: {
    alias: {
      "@": new URL("./src", import.meta.url).pathname,
    },
  },
  test: {
    environment: "node",
    // Scoped to src/ — Vitest's default glob also matches *.spec.ts,
    // which is exactly the convention the Playwright suite under
    // tests/e2e uses (see playwright.config.ts); without this, `npm test`
    // tries to run those through Vitest too and fails immediately, since
    // they call Playwright's own test()/expect(), not Vitest's.
    include: ["src/**/*.test.ts"],
  },
});
