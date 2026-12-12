// Runs as part of `npm run build`. On Vercel production deploys only, it
// applies any pending database migrations before the app is built, so a
// merged schema change (like the RateLimit table) can't go live without
// its table. Preview deploys and CI skip it on purpose: a preview build of
// an unmerged branch must never change the production database.
import { execSync } from "node:child_process";

if (process.env.VERCEL_ENV === "production") {
  console.log("Production deploy: applying database migrations...");
  execSync("npx prisma migrate deploy", { stdio: "inherit" });
} else {
  console.log(`Skipping migrations (VERCEL_ENV=${process.env.VERCEL_ENV ?? "unset"}).`);
}
