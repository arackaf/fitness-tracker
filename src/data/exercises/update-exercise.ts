import { and, eq, inArray, ne, not } from "drizzle-orm";

import type { DB } from "@/data/db";
import type { CreateExerciseInput } from "@/data/exercises/create-exercise";
import { exercises as exercisesTable, muscleGroup } from "@/drizzle/schema";

export type UpdateExerciseInput = Omit<CreateExerciseInput, "id"> & {
  id: number;
};

export type UpdateExerciseResult =
  | {
      error: true;
      message: "This exercise exists";
      code: "EXERCISE_EXISTS";
    }
  | {
      error: false;
    };

export const updateExercise = async (db: DB, input: UpdateExerciseInput): Promise<UpdateExerciseResult> => {
  const name = input.name.trim();
  const muscleGroupIds = Array.from(new Set(input.muscleGroups));

  if (muscleGroupIds.length > 0) {
    const [foreignMuscleGroup] = await db
      .select({ id: muscleGroup.id })
      .from(muscleGroup)
      .where(and(inArray(muscleGroup.id, muscleGroupIds), not(eq(muscleGroup.userId, input.userId))))
      .limit(1);

    if (foreignMuscleGroup != null) {
      throw new Error("One or more muscle groups were not found.");
    }
  }

  const [duplicate] = await db
    .select({ id: exercisesTable.id })
    .from(exercisesTable)
    .where(
      and(eq(exercisesTable.userId, input.userId), eq(exercisesTable.name, name), ne(exercisesTable.id, input.id)),
    )
    .limit(1);

  if (duplicate) {
    return {
      error: true,
      message: "This exercise exists",
      code: "EXERCISE_EXISTS",
    };
  }

  await db
    .update(exercisesTable)
    .set({
      name,
      description: input.description ?? null,
      muscleGroups: muscleGroupIds,
      isCompound: input.isCompound ?? null,
      isBodyweight: input.isBodyweight ?? null,
      executionType: input.executionType,
    })
    .where(and(eq(exercisesTable.id, input.id), eq(exercisesTable.userId, input.userId)));

  return { error: false };
};
