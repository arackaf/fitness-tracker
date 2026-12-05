import { and, eq } from "drizzle-orm";

import type { DB } from "@/data/db";
import { exercises as exercisesTable } from "@/drizzle/schema";

type DeleteExerciseInput = {
  id: number;
  userId: string;
};

export const deleteExercise = async (db: DB, input: DeleteExerciseInput) => {
  await db.delete(exercisesTable).where(and(eq(exercisesTable.id, input.id), eq(exercisesTable.userId, input.userId)));
};
