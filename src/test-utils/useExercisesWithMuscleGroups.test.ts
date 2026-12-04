// @vitest-environment jsdom

import { createElement, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";

import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { exercisesHandler, muscleGroupsHandler } from "./msw/handlers";
import { setupMsw } from "./msw/setup";

import { useExercisesWithMuscleGroups } from "./useExercisesWithMuscleGroups";

const server = setupMsw(exercisesHandler, muscleGroupsHandler);

function renderUseExercisesWithMuscleGroups() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
  return { ...renderHook(() => useExercisesWithMuscleGroups(), { wrapper }), queryClient };
}

// A response that never arrives, so the request stays in flight for the whole test
const neverResolve = () => new Promise<never>(() => {});

describe("useExercisesWithMuscleGroups", () => {
  describe("loading state", () => {
    it("is loading while exercises are pending, even after muscle groups load", async () => {
      server.use(http.get("*/api/exercises", neverResolve));

      const { result, queryClient } = renderUseExercisesWithMuscleGroups();

      await waitFor(() => expect(queryClient.getQueryState(["muscle-groups"])?.status).toBe("success"));
      expect(queryClient.getQueryState(["exercises"])?.status).toBe("pending");
      expect(result.current).toEqual({ loading: true });
    });

    it("is loading while muscle groups are pending, even after exercises load", async () => {
      server.use(http.get("*/api/muscle-groups", neverResolve));

      const { result, queryClient } = renderUseExercisesWithMuscleGroups();

      await waitFor(() => expect(queryClient.getQueryState(["exercises"])?.status).toBe("success"));
      expect(queryClient.getQueryState(["muscle-groups"])?.status).toBe("pending");
      expect(result.current).toEqual({ loading: true });
    });

    it("is loading while both requests are pending", () => {
      server.use(http.get("*/api/exercises", neverResolve), http.get("*/api/muscle-groups", neverResolve));

      const { result, queryClient } = renderUseExercisesWithMuscleGroups();

      expect(queryClient.getQueryState(["exercises"])?.status).toBe("pending");
      expect(queryClient.getQueryState(["muscle-groups"])?.status).toBe("pending");
      expect(result.current).toEqual({ loading: true });
    });
  });

  it("returns exercises with muscle group ids replaced by names", async () => {
    const { result } = renderUseExercisesWithMuscleGroups();

    await waitFor(() => expect(result.current).toHaveProperty("exercises"));

    expect(result.current).toEqual({
      exercises: [
        expect.objectContaining({ id: 10, name: "Bench Press", muscleGroups: ["Chest", "Triceps"] }),
        expect.objectContaining({ id: 11, name: "Squat", muscleGroups: ["Quads"] }),
      ],
    });
  });

  it("drops muscle group ids that have no matching muscle group", async () => {
    server.use(
      http.get("*/api/exercises", () =>
        HttpResponse.json([
          {
            id: 12,
            userId: "user-1",
            name: "Mystery Lift",
            description: null,
            muscleGroups: [1, 999],
            isCompound: false,
            isBodyweight: false,
            executionType: "repetition",
          },
        ]),
      ),
    );

    const { result } = renderUseExercisesWithMuscleGroups();

    await waitFor(() => expect(result.current).toHaveProperty("exercises"));
    expect(result.current).toEqual({
      exercises: [expect.objectContaining({ name: "Mystery Lift", muscleGroups: ["Chest"] })],
    });
  });

  it("returns an error when the exercises request fails", async () => {
    server.use(http.get("*/api/exercises", () => HttpResponse.json({ error: true }, { status: 500 })));

    const { result } = renderUseExercisesWithMuscleGroups();

    await waitFor(() => expect(result.current).toEqual({ error: true }));
  });

  it("returns an error when the muscle groups request fails", async () => {
    server.use(http.get("*/api/muscle-groups", () => HttpResponse.json({ error: true }, { status: 403 })));

    const { result } = renderUseExercisesWithMuscleGroups();

    await waitFor(() => expect(result.current).toEqual({ error: true }));
  });
});
