import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "./safe-redirect";

describe("safeRedirectPath", () => {
  it("keeps ordinary same-site paths", () => {
    expect(safeRedirectPath("/book", "/dashboard")).toBe("/book");
    expect(safeRedirectPath("/admin/appointments/abc/edit", "/admin")).toBe(
      "/admin/appointments/abc/edit",
    );
    expect(safeRedirectPath("/dashboard?deposit=success", "/")).toBe("/dashboard?deposit=success");
  });

  it("falls back when next is missing or not a string", () => {
    expect(safeRedirectPath(undefined, "/dashboard")).toBe("/dashboard");
    expect(safeRedirectPath("", "/dashboard")).toBe("/dashboard");
    expect(safeRedirectPath(["/book"], "/dashboard")).toBe("/dashboard");
  });

  it("rejects links to other sites", () => {
    for (const bad of [
      "//evil.com",
      "//evil.com/login",
      "/\\evil.com",
      "/\\/evil.com",
      "https://evil.com",
      "javascript:alert(1)",
      "evil.com",
      "/%0a/evil.com".replace("%0a", "\n"),
    ]) {
      expect(safeRedirectPath(bad, "/dashboard")).toBe("/dashboard");
    }
  });
});
