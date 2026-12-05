import { expect, test } from "@playwright/test";

test("public page shows the welcome header", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("header").locator("p", { hasText: "Plates and Gains" })).toBeVisible();
});

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) {
    await page.pause();
  }
});
