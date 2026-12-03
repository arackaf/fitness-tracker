import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import type { Exercise, MuscleGroup } from "@/data/types";
import { useMuscleGroupLookup } from "@/lib/musclegroup-lookup";
import { exercisesQueryOptions } from "@/server-functions/exercises-query-options";
import { muscleGroupsQueryOptions } from "@/server-functions/muscle-groups-query-options";

export type ExerciseWithMuscleGroupNames = Omit<Exercise, "muscleGroups"> & {
  muscleGroups: string[];
};

export type ExercisesWithMuscleGroupsResult =
  { exercises: ExerciseWithMuscleGroupNames[] } | { error: true } | { loading: true };

// Stable reference so the lookup's memo doesn't rebuild every render while loading
const NO_MUSCLE_GROUPS: MuscleGroup[] = [];

export function useExercisesWithMuscleGroups(): ExercisesWithMuscleGroupsResult {
  const exercisesQuery = useQuery(exercisesQueryOptions());
  const muscleGroupsQuery = useQuery(muscleGroupsQueryOptions());
  const muscleGroupLookup = useMuscleGroupLookup(muscleGroupsQuery.data ?? NO_MUSCLE_GROUPS);

  const exercises = useMemo(() => {
    if (!exercisesQuery.data || !muscleGroupsQuery.data || muscleGroupsQuery.isError || exercisesQuery.isError) {
      return null;
    }

    return exercisesQuery.data.map(exercise => ({
      ...exercise,
      muscleGroups: exercise.muscleGroups.map(id => muscleGroupLookup.get(id)?.name).filter(name => name != null),
    }));
  }, [
    exercisesQuery.data,
    muscleGroupsQuery.data,
    exercisesQuery.isError,
    muscleGroupsQuery.isError,
    muscleGroupLookup,
  ]);

  if (exercisesQuery.isError || muscleGroupsQuery.isError) {
    return { error: true };
  }
  if (exercises) {
    return { exercises };
  }
  return { loading: true };
}
