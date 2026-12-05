import { test as base } from "@playwright/test";
import { v7 as uuid7 } from "uuid";

import { getDb, type DB } from "../../src/data/db";
import { exercises } from "../../src/drizzle/schema";
import { createTestPool, TEST_USER_ID } from "./auth";

export type TestExercise = { id: number; name: string };

/**
 * Gives each test a freshly inserted exercise (owned by the test user) with a unique name.
 * Combine with the auth fixture via mergeTests.
 */
export const test = base.extend<{ exercise: TestExercise }, { db: DB }>({
  db: [
    async ({}, use) => {
      const pool = createTestPool();
      await use(getDb(pool));
      await pool.end();
    },
    { scope: "worker" },
  ],

  exercise: async ({ db }, use) => {
    const name = `Exercise ${uuid7()}`;
    const [row] = await db
      .insert(exercises)
      .values({ userId: TEST_USER_ID, name, muscleGroups: [], executionType: "repetition" })
      .returning({ id: exercises.id });

    await use({ id: row.id, name });
  },
});
