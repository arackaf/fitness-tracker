import { expect, test } from "@playwright/test";

test("public page shows the welcome header", async ({ page }) => {
  await page.goto("/public-page");

  await expect(page.getByRole("heading", { name: "Welcome to Plates and Gains" })).toBeVisible();
});
