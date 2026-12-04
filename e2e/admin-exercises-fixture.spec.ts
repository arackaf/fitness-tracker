import { expect, test } from "./fixtures/auth";

test("logged-in user can browse to the admin exercises page", async ({ page }) => {
  await page.goto("/app/admin/exercises");

  // The nav link also says "Exercises", so target the page heading specifically
  await expect(page.getByRole("heading", { name: "Exercises" })).toBeVisible();
});
