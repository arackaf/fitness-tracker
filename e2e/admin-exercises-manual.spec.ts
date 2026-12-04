import { expect, test } from "@playwright/test";
import { betterAuth } from "better-auth";
import { testUtils } from "better-auth/plugins";
import { Pool } from "pg";

process.loadEnvFile(".env.local");

test("logged-in user can browse to the admin exercises page", async ({ page, context }) => {
  // Build a better-auth instance in Node against the same local database and secret the dev server uses
  const pool = new Pool({ connectionString: process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE });
  const auth = betterAuth({
    database: pool,
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: "http://localhost:3000",
    plugins: [testUtils()],
  });
  const ctx = await auth.$context;

  // Sessions reference a user row, so make sure the test user exists
  if (!(await ctx.internalAdapter.findUserById("test-user"))) {
    await ctx.test.saveUser(
      ctx.test.createUser({ id: "test-user", name: "Test User", email: "test-user@example.com", emailVerified: true }),
    );
  }

  // Log in as the test user by putting its session cookies into the browser
  await context.addCookies(await ctx.test.getCookies({ userId: "test-user", domain: "localhost" }));
  await pool.end();

  await page.goto("/app/admin/exercises");

  // The nav link also says "Exercises", so target the page heading specifically
  await expect(page.getByRole("heading", { name: "Exercises" })).toBeVisible();
});
