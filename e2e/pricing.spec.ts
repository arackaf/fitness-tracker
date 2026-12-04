import { expect, test } from "@playwright/test";

test("pricing page shows the monthly price", async ({ page }) => {
  await page.goto("/pricing");

  await expect(page.getByText("$10 per month")).toBeVisible();
});

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) {
    await page.pause();
  }
});
