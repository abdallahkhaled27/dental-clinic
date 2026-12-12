import { describe, expect, it } from "vitest";
import { createHash } from "crypto";
import { hashToken } from "./token-hash";

describe("hashToken", () => {
  it("returns the SHA-256 hex digest, matching Postgres' encode(sha256(...), 'hex')", () => {
    expect(hashToken("abc")).toBe(createHash("sha256").update("abc").digest("hex"));
    expect(hashToken("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });

  it("never returns the token itself", () => {
    const token = "a".repeat(64);
    expect(hashToken(token)).not.toBe(token);
    expect(hashToken(token)).toHaveLength(64);
  });
});
