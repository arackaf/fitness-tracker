import { useMemo } from "react";
import { queryOptions, useQuery } from "@tanstack/react-query";

import type { Exercise, MuscleGroup } from "@/data/types";
import { useMuscleGroupLookup } from "@/lib/musclegroup-lookup";
import { fetchJson } from "./fetchJson";

export type ExerciseWithMuscleGroupNames = Omit<Exercise, "muscleGroups"> & {
  muscleGroups: string[];
};

export type ExercisesWithMuscleGroupsResult =
  { exercises: ExerciseWithMuscleGroupNames[] } | { error: true } | { loading: true };

const exercisesQueryOptions = () =>
  queryOptions({
    queryKey: ["exercises"],
    queryFn: () => fetchJson<Exercise[]>("/api/exercises"),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 5,
    retry: 0,
  });

const muscleGroupsQueryOptions = () =>
  queryOptions({
    queryKey: ["muscle-groups"],
    queryFn: () => fetchJson<MuscleGroup[]>("/api/muscle-groups"),
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
    gcTime: 1000 * 60 * 60 * 24, // 24 hours
    retry: 0,
  });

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
