// Validates a `?next=` value before redirecting to it after login. A check
// like `next.startsWith("/")` isn't enough: "//evil.com" also starts with
// "/" but browsers treat it as a link to another site, and "/\evil.com" is
// normalized to the same thing. That would let anyone send a patient a
// genuine link to this site that bounces them to a look-alike page after
// they sign in. Only a plain same-site path is allowed through.
export function safeRedirectPath(next: unknown, fallback: string): string {
  if (typeof next !== "string" || next.length === 0 || next.length > 2048) return fallback;
  if (!next.startsWith("/") || next.startsWith("//")) return fallback;
  // Backslashes and control characters have no place in our own paths and
  // are exactly what browser normalization quirks rely on.
  if (/[\\\u0000-\u001f\u007f]/.test(next)) return fallback;

  try {
    const base = "https://same-site.invalid";
    const url = new URL(next, base);
    if (url.origin !== base) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
