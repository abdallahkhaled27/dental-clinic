import { describe, expect, it } from "vitest";
import { buildContentSecurityPolicy, generateNonce, sentryReportOrigin } from "./csp";

describe("buildContentSecurityPolicy", () => {
  it("only allows scripts carrying this response's nonce in production", () => {
    const csp = buildContentSecurityPolicy("abc123", false);
    expect(csp).toContain("script-src 'self' 'nonce-abc123' 'strict-dynamic'");
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).not.toContain("unsafe-inline");
    expect(csp).toContain("style-src 'self' 'nonce-abc123'");
  });

  it("blocks framing, plugins and foreign form targets", () => {
    const csp = buildContentSecurityPolicy("n", false);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).toContain("base-uri 'self'");
  });

  it("relaxes only what React's dev tooling needs in development", () => {
    const csp = buildContentSecurityPolicy("n", true);
    expect(csp).toContain("'unsafe-eval'");
    expect(csp).toContain("style-src 'self' 'unsafe-inline'");
  });
});

describe("generateNonce", () => {
  it("is different on every call", () => {
    const nonces = new Set(Array.from({ length: 50 }, () => generateNonce()));
    expect(nonces.size).toBe(50);
  });
});

describe("sentryReportOrigin", () => {
  it("allows only the DSN's ingest host, and nothing when monitoring is off", () => {
    expect(sentryReportOrigin("https://abc@o123.ingest.de.sentry.io/456")).toBe("https://o123.ingest.de.sentry.io");
    expect(sentryReportOrigin(undefined)).toBeNull();
    expect(sentryReportOrigin("not a url")).toBeNull();
    expect(buildContentSecurityPolicy("n", false, "https://o1.ingest.sentry.io")).toContain(
      "connect-src 'self' https://o1.ingest.sentry.io",
    );
    expect(buildContentSecurityPolicy("n", false)).toContain("connect-src 'self';");
  });
});
