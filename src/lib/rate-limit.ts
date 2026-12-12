import "server-only";
import { prisma } from "./prisma";

// A fixed-window rate limiter backed by Postgres — one row per key, reset
// once its window passes. It used to keep counters in a Map in server
// memory, which only works on a single long-running process: on Vercel
// every request can hit a different (or freshly started) serverless
// instance, each with its own empty Map, so login and forgot-password were
// effectively unlimited. The database is the one thing every instance
// shares.
//
// The whole check-and-increment is a single INSERT ... ON CONFLICT
// statement, so two simultaneous requests can't both read the same old
// count and slip under the limit together.
export async function isRateLimited(key: string, limit: number, windowMs: number): Promise<boolean> {
  try {
    const rows = await prisma.$queryRaw<{ count: number }[]>`
      INSERT INTO "RateLimit" ("key", "count", "resetAt")
      VALUES (${key}, 1, NOW() + make_interval(secs => ${windowMs / 1000}::double precision))
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN "RateLimit"."resetAt" <= NOW() THEN 1 ELSE "RateLimit"."count" + 1 END,
        "resetAt" = CASE WHEN "RateLimit"."resetAt" <= NOW() THEN EXCLUDED."resetAt" ELSE "RateLimit"."resetAt" END
      RETURNING "count"
    `;

    // Expired rows are harmless (the next hit just resets them), but one
    // row per visitor IP would pile up forever; clearing old ones on a
    // small fraction of calls keeps the table tiny without a separate job.
    if (Math.random() < 0.01) {
      await prisma.$executeRaw`DELETE FROM "RateLimit" WHERE "resetAt" < NOW() - INTERVAL '1 day'`;
    }

    return Number(rows[0]?.count ?? 0) > limit;
  } catch (error) {
    // Fail open: if the database is unreachable, the request that follows
    // (a login, a booking) can't succeed anyway, and refusing everyone
    // because the limiter itself broke would be worse than letting it
    // through. Logged so the failure is visible.
    console.error("Rate limiter unavailable, allowing request:", error);
    return false;
  }
}

// Best-effort client identifier. Behind a reverse proxy (Vercel, most
// hosts) the real client IP arrives in x-forwarded-for; in plain local
// dev that header is usually absent, so every request falls back to the
// same "unknown" bucket — fine for testing, but worth knowing.
export function getClientKey(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  return forwardedFor?.split(",")[0]?.trim() ?? "unknown";
}
