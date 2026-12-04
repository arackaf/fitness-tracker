import { expect, test } from "@playwright/test";

test("public page shows the welcome header", async ({ page }) => {
  await page.goto("/public-page");

  await expect(page.getByRole("heading", { name: "Welcome to Plates and Gains" })).toBeVisible();
});

/*

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) {
    await page.pause();
  }
});

*/
