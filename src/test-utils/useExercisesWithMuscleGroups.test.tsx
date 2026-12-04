// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

import type { Exercise, MuscleGroup } from "@/data/types";
import { getExercisesServerFn } from "@/server-functions/exercises";
import { getMuscleGroupsServerFn } from "@/server-functions/muscle-groups";

import { useExercisesWithMuscleGroups } from "./useExercisesWithMuscleGroups";

vi.mock("@/server-functions/exercises", () => ({
  getExercisesServerFn: vi.fn(),
  searchExercisesServerFn: vi.fn(),
}));

vi.mock("@/server-functions/muscle-groups", () => ({
  getMuscleGroupsServerFn: vi.fn(),
}));

const mockGetExercises = vi.mocked(getExercisesServerFn);
const mockGetMuscleGroups = vi.mocked(getMuscleGroupsServerFn);

const pending = () => new Promise<never>(() => {});

const muscleGroups = [
  { id: 1, name: "Chest" },
  { id: 2, name: "Triceps" },
  { id: 3, name: "Quads" },
] as MuscleGroup[];

const exercises = [
  { id: 10, name: "Bench Press", muscleGroups: [1, 2] },
  { id: 11, name: "Squat", muscleGroups: [3] },
  { id: 12, name: "Mystery Move", muscleGroups: [99, 1] },
] as unknown as Exercise[];

function renderExercisesHook() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return renderHook(() => useExercisesWithMuscleGroups(), { wrapper });
}

describe("useExercisesWithMuscleGroups", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  describe("loading", () => {
    it("is loading when both queries are pending", () => {
      mockGetExercises.mockReturnValue(pending());
      mockGetMuscleGroups.mockReturnValue(pending());

      const { result } = renderExercisesHook();

      expect(result.current).toEqual({ loading: true });
    });

    it("is loading when only exercises are pending", async () => {
      mockGetExercises.mockReturnValue(pending());
      mockGetMuscleGroups.mockResolvedValue(muscleGroups);

      const { result } = renderExercisesHook();

      await waitFor(() => expect(mockGetMuscleGroups).toHaveBeenCalled());
      // let the resolved muscle-groups query settle
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(result.current).toEqual({ loading: true });
    });

    it("is loading when only muscle groups are pending", async () => {
      mockGetExercises.mockResolvedValue(exercises);
      mockGetMuscleGroups.mockReturnValue(pending());

      const { result } = renderExercisesHook();

      await waitFor(() => expect(mockGetExercises).toHaveBeenCalled());
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(result.current).toEqual({ loading: true });
    });
  });

  describe("data", () => {
    it("replaces muscle group ids with names, dropping unknown ids", async () => {
      mockGetExercises.mockResolvedValue(exercises);
      mockGetMuscleGroups.mockResolvedValue(muscleGroups);

      const { result } = renderExercisesHook();

      await waitFor(() => expect(result.current).toHaveProperty("exercises"));
      expect(result.current).toEqual({
        exercises: [
          { id: 10, name: "Bench Press", muscleGroups: ["Chest", "Triceps"] },
          { id: 11, name: "Squat", muscleGroups: ["Quads"] },
          { id: 12, name: "Mystery Move", muscleGroups: ["Chest"] },
        ],
      });
    });
  });
});
