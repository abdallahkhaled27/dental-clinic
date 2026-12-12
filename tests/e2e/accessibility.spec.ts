import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { testEmail, deletePatientByEmail } from "./helpers/db";

// Automated accessibility checks (WCAG 2.1 A and AA) with axe-core, the
// same engine browser accessibility tools use. It catches the problems a
// machine can detect — missing labels, low contrast, unnamed buttons,
// broken heading order, missing language — on every pull request, so they
// can't quietly come back. It doesn't replace trying the site with a
// keyboard and a screen reader, which still catches things it can't.
async function expectNoViolations(page: Page, name: string) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  const summary = results.violations.map((v) => ({
    page: name,
    rule: v.id,
    impact: v.impact,
    help: v.help,
    targets: v.nodes.slice(0, 5).map((n) => n.target.join(" ")),
  }));
  if (summary.length) console.log(JSON.stringify(summary, null, 2));

  expect(summary, `Accessibility violations on ${name}`).toEqual([]);
}

const publicPages = [
  { name: "home (English)", path: "/" },
  { name: "home (Arabic)", path: "/ar" },
  { name: "patient login", path: "/login" },
  { name: "patient login (Arabic)", path: "/ar/login" },
  { name: "register", path: "/register" },
  { name: "forgot password", path: "/forgot-password" },
  { name: "staff login", path: "/admin/login" },
];

test.describe("accessibility", () => {
  for (const { name, path } of publicPages) {
    test(`${name} has no WCAG A/AA violations`, async ({ page }) => {
      await page.goto(path);
      await expectNoViolations(page, name);
    });
  }

  test("chat widget, once opened, has no WCAG A/AA violations", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open chat" }).click();
    await expectNoViolations(page, "chat widget");
  });

  test.describe("signed-in pages", () => {
    const email = testEmail("a11y");

    test.afterAll(async () => {
      await deletePatientByEmail(email);
    });

    test("dashboard and booking form have no WCAG A/AA violations", async ({ page }) => {
      await page.goto("/register");
      await page.getByLabel("Full Name").fill("Accessibility Check");
      await page.getByLabel("Email").fill(email);
      await page.getByLabel("Password").fill("RealPassword123");
      await page.getByRole("button", { name: "Create account" }).click();
      await expect(page).toHaveURL(/\/dashboard/);
      await expectNoViolations(page, "dashboard");

      await page.goto("/book");
      await expectNoViolations(page, "booking form");
    });
  });
});
