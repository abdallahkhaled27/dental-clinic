import { createHash } from "crypto";

// Session and password-reset tokens are long random secrets. The browser
// (cookie) or the email link holds the token itself; the database only
// ever stores its SHA-256 hash. If the database were ever copied or
// leaked, those hashes are useless for logging in or resetting a password,
// because you can't get the token back from its hash.
//
// A plain, unsalted SHA-256 is the right tool here (unlike for passwords,
// which use bcrypt): the tokens are 32 random bytes, so there is nothing to
// guess and nothing to slow down.
export function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}
