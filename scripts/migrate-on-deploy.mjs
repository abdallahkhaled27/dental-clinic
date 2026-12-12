// Runs as part of `npm run build`. On Vercel production deploys only, it
// applies any pending database migrations before the app is built, so a
// merged schema change (like the RateLimit table) can't go live without
// its table. Preview deploys and CI skip it on purpose: a preview build of
// an unmerged branch must never change the production database.
//
// It can also create or reset the staff (admin) login, for when the
// password is lost and nobody has direct access to the database:
//   1. In Vercel → Settings → Environment Variables (Production), add
//      ADMIN_EMAIL and ADMIN_PASSWORD (type: Secret).
//   2. Redeploy. The build runs prisma/create-admin.ts against the
//      production database: it sets that account's password, creating the
//      account if the email is new.
//   3. Delete both variables again. While they're set, every deploy resets
//      that password back to ADMIN_PASSWORD.
import { execSync } from "node:child_process";

if (process.env.VERCEL_ENV === "production") {
  console.log("Production deploy: applying database migrations...");
  execSync("npx prisma migrate deploy", { stdio: "inherit" });

  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    if (process.env.ADMIN_PASSWORD.length < 12) {
      // Fail the deploy rather than set a weak staff password; the live
      // site stays on the previous deployment.
      throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
    }
    console.log("ADMIN_EMAIL/ADMIN_PASSWORD set: creating or resetting the staff account...");
    execSync("npx tsx prisma/create-admin.ts", { stdio: "inherit" });
    console.warn("Remove ADMIN_EMAIL and ADMIN_PASSWORD from Vercel now that the account is set.");
  }
} else {
  console.log(`Skipping migrations (VERCEL_ENV=${process.env.VERCEL_ENV ?? "unset"}).`);
}
