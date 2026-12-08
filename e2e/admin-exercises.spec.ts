import type { Pool } from "pg";
import { v7 as uuid7 } from "uuid";

import { getDb, type DB } from "../src/data/db";
import { muscleGroup } from "../src/drizzle/schema";
import { mergeTests } from "@playwright/test";

import { createTestPool, expect, test, TEST_USER_ID } from "./fixtures/auth";
import { test as exerciseTest } from "./fixtures/exercise";

const testWithExercise = mergeTests(test, exerciseTest);

let pool: Pool;
let db: DB;

test.beforeAll(() => {
  pool = createTestPool();
  db = getDb(pool);
});

test.afterAll(async () => {
  await pool.end();
});

// Muscle group names are unique per user, so reuse the row if an earlier run already made it
const insertMuscleGroup = async (name: string): Promise<number> => {
  const [row] = await db
    .insert(muscleGroup)
    .values({ userId: TEST_USER_ID, name })
    .onConflictDoUpdate({ target: [muscleGroup.userId, muscleGroup.name], set: { name } })
    .returning({ id: muscleGroup.id });
  return row.id;
};

test("create an exercise with muscle groups", async ({ page }) => {
  await insertMuscleGroup("Chest");
  await insertMuscleGroup("Triceps");

  const name = `Bench Press ${uuid7()}`;

  await page.goto("/app/admin/exercises");
  await page.getByRole("button", { name: "Create Exercise" }).click();

  const dialog = await page.getByRole("dialog");
  await dialog.getByPlaceholder("Exercise name").fill(name);

  for (const muscleGroup of ["Chest", "Triceps"]) {
    await dialog.getByPlaceholder("Search muscle groups").fill(muscleGroup);
    await page.getByRole("option", { name: muscleGroup, exact: true }).click();
  }

  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();

  const listItem = page.getByRole("listitem").filter({ has: page.getByText(name, { exact: true }) });
  await expect(listItem).toBeVisible();
  await expect(listItem).toContainText("Chest");
  await expect(listItem).toContainText("Triceps");
});

testWithExercise("edit an exercise name", async ({ page, exercise }) => {
  const { name } = exercise;

  await page.goto("/app/admin/exercises");
  await expect(page.getByText(name, { exact: true })).toBeVisible();

  await page.getByRole("button", { name: `Edit ${name}` }).click();

  const dialog = page.getByRole("dialog");
  await dialog.getByPlaceholder("Exercise name").fill(`${name} NEW`);
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();

  await expect(page.getByText(`${name} NEW`, { exact: true })).toBeVisible();
  await expect(page.getByText(name, { exact: true })).toHaveCount(0);
});

testWithExercise("delete an exercise", async ({ page, exercise }) => {
  const { name } = exercise;

  await page.goto("/app/admin/exercises");
  await expect(page.getByText(name, { exact: true })).toBeVisible();

  await page.getByRole("button", { name: `Edit ${name}` }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete", exact: true }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete Exercise" }).click();

  await expect(page.getByText(name, { exact: true })).toHaveCount(0);
});
