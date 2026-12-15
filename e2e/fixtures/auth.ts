import { TEST_USER_ID } from "@/lib/test-utils/playwright-utils";
import { test as base } from "@playwright/test";
import { betterAuth } from "better-auth";
import { testUtils } from "better-auth/plugins";
import { Pool } from "pg";

// The app's auth lives in the Cloudflare worker, so Playwright (in Node) builds its own better-auth
// instance against the same database and secret. Sessions it creates are real sessions the dev
// server accepts. Both values come from the environment (set by e2e/run-playwright.ts).

export function createTestAuth(pool: Pool) {
  return betterAuth({
    database: pool,
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: "http://localhost:3000",
    plugins: [testUtils()],
  });
}

type TestAuth = ReturnType<typeof createTestAuth>;

export const createTestPool = () =>
  new Pool({ connectionString: process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE });

/**
 * Use in place of Playwright's `test` for specs that need a logged-in user.
 * Every page in the test starts with session cookies for "test-user".
 * The user itself is created once, before any worker starts, in e2e/global-setup.ts.
 */
export const test = base.extend<object, { testAuth: TestAuth }>({
  testAuth: [
    async ({}, use) => {
      const pool = createTestPool();

      const auth = createTestAuth(pool);
      await use(auth);

      await pool.end();
    },
    { scope: "worker" },
  ],

  context: async ({ context, testAuth }, use) => {
    const ctx = await testAuth.$context;
    await context.addCookies(await ctx.test.getCookies({ userId: TEST_USER_ID, domain: "localhost" }));
    await use(context);
  },
});

export { expect } from "@playwright/test";
