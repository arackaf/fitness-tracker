import { createTestAuth, createTestPool, TEST_USER_ID } from "./fixtures/auth";

// Runs once, before any Playwright worker starts. Creating the test user here (not per worker)
// avoids workers racing to insert the same user row.
export default async function globalSetup() {
  const pool = createTestPool();
  try {
    const ctx = await createTestAuth(pool).$context;

    // Sessions reference a user row, so the user has to exist before tests can log in as it
    if (!(await ctx.internalAdapter.findUserById(TEST_USER_ID))) {
      await ctx.test.saveUser(
        ctx.test.createUser({ id: TEST_USER_ID, name: "Test User", email: "test-user@example.com", emailVerified: true }),
      );
    }
  } finally {
    await pool.end();
  }
}
