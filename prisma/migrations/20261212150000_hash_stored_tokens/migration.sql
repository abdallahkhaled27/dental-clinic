-- Tokens are now stored as their SHA-256 hex digest (see src/lib/token-hash.ts).
-- Hash the rows that already exist in place, so every session that is
-- currently signed in, and every reset link already sent, keeps working:
-- the app hashes the cookie/link token the same way before looking it up.
-- Postgres' sha256() over the token's UTF-8 bytes, hex-encoded, is exactly
-- what Node's createHash("sha256").update(token, "utf8").digest("hex") gives.
UPDATE "Session" SET "token" = encode(sha256(convert_to("token", 'UTF8')), 'hex');
UPDATE "PatientSession" SET "token" = encode(sha256(convert_to("token", 'UTF8')), 'hex');
UPDATE "PasswordResetToken" SET "token" = encode(sha256(convert_to("token", 'UTF8')), 'hex');
