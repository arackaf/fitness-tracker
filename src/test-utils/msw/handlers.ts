import { http, HttpResponse } from "msw";

import type { Exercise, MuscleGroup } from "@/data/types";

export const mockMuscleGroups: MuscleGroup[] = [
  { id: 1, userId: "user-1", name: "Chest" },
  { id: 2, userId: "user-1", name: "Triceps" },
  { id: 3, userId: "user-1", name: "Quads" },
];

export const mockExercises: Exercise[] = [
  {
    id: 10,
    userId: "user-1",
    name: "Bench Press",
    description: null,
    muscleGroups: [1, 2],
    isCompound: true,
    isBodyweight: false,
    executionType: "repetition",
  },
  {
    id: 11,
    userId: "user-1",
    name: "Squat",
    description: null,
    muscleGroups: [3],
    isCompound: true,
    isBodyweight: false,
    executionType: "repetition",
  },
];

export const exercisesHandler = http.get("*/api/exercises", () => HttpResponse.json(mockExercises));

export const muscleGroupsHandler = http.get("*/api/muscle-groups", () => HttpResponse.json(mockMuscleGroups));
