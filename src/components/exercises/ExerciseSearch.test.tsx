import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ComponentProps } from "react";

import type { Exercise } from "@/data/types";
import { searchExercisesServerFn } from "@/server-functions/exercises";

import { ExerciseSearch } from "./ExerciseSearch";
import type { MuscleGroup } from "./ExerciseSelector";

vi.mock("@/server-functions/exercises", () => ({
  getExercisesServerFn: vi.fn(),
  searchExercisesServerFn: vi.fn(),
}));

const mockSearchExercises = vi.mocked(searchExercisesServerFn);

const DEBOUNCE_MS = 300;

const muscleGroups = [
  { id: 1, name: "chest" },
  { id: 2, name: "triceps" },
  { id: 3, name: "back" },
] as MuscleGroup[];

const benchPress = { id: 10, name: "Bench Press", muscleGroups: [2, 1] };
const chestFly = { id: 11, name: "Chest Fly", muscleGroups: [1] };
const cableCrossover = { id: 12, name: "Cable Crossover", muscleGroups: [1] };
const barbellRow = { id: 13, name: "Barbell Row", muscleGroups: [3] };
const plank = { id: 14, name: "Plank", muscleGroups: [] };
const mysteryMove = { id: 15, name: "Mystery Move", muscleGroups: [99] };

const asExercises = (exercises: { id: number; name: string; muscleGroups: number[] }[]) =>
  exercises as unknown as Exercise[];

type Deferred<T> = { promise: Promise<T>; resolve: (value: T) => void };

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(res => {
    resolve = res;
  });
  return { promise, resolve };
}

function renderExerciseSearch(props: Partial<ComponentProps<typeof ExerciseSearch>> = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const onSelect = vi.fn();

  const result = render(
    <QueryClientProvider client={queryClient}>
      <ExerciseSearch muscleGroups={muscleGroups} onSelect={onSelect} {...props} />
    </QueryClientProvider>,
  );

  return { ...result, onSelect };
}

// Both the trigger button and the cmdk input have role="combobox"; the trigger is the one that's a button.
const getTrigger = () => screen.getAllByRole("combobox").find(element => element.tagName === "BUTTON")!;
const getSearchInput = () => screen.getByTestId("exercise-search-input");

function openPopover() {
  fireEvent.click(getTrigger());
}

function type(value: string) {
  fireEvent.change(getSearchInput(), { target: { value } });
}

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

/** Types a search term and waits out the debounce, letting any resolved query settle. */
async function search(value: string) {
  type(value);
  await advance(DEBOUNCE_MS);
  // React Query batches its notifications on a zero-delay timeout
  await advance(0);
}

const getGroupHeadings = () =>
  screen
    .getAllByRole("group")
    .map(group => document.getElementById(group.getAttribute("aria-labelledby")!)!.textContent);

const getOptionNames = (container: HTMLElement = document.body) =>
  within(container)
    .getAllByRole("option")
    .map(option => option.querySelector("span")!.textContent);

const getGroup = (heading: string) =>
  screen
    .getAllByRole("group")
    .find(group => document.getElementById(group.getAttribute("aria-labelledby")!)!.textContent === heading)!;

describe("ExerciseSearch", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  describe("trigger", () => {
    it("shows a placeholder when nothing is selected", () => {
      const { container } = renderExerciseSearch();

      expect(getTrigger()).toHaveTextContent("Select an exercise");
      expect(container.querySelector("input.sr-only")).toHaveValue("");
    });

    it("shows the selected exercise's name and exposes its id in the hidden input", () => {
      const { container } = renderExerciseSearch({ selectedExercise: { id: 10, name: "Bench Press" } });

      expect(getTrigger()).toHaveTextContent("Bench Press");
      expect(container.querySelector("input.sr-only")).toHaveValue("10");
    });

    it("applies the className to the trigger", () => {
      renderExerciseSearch({ className: "my-custom-class" });

      expect(getTrigger()).toHaveClass("my-custom-class");
    });

    it("keeps the popover closed until the trigger is clicked", () => {
      renderExerciseSearch();

      expect(screen.queryByTestId("exercise-search-input")).not.toBeInTheDocument();
      expect(getTrigger()).toHaveAttribute("aria-expanded", "false");

      openPopover();

      expect(getSearchInput()).toBeInTheDocument();
      expect(getTrigger()).toHaveAttribute("aria-expanded", "true");
    });
  });

  describe("searching", () => {
    it("prompts for a search term and doesn't query before anything is typed", async () => {
      renderExerciseSearch();
      openPopover();

      await advance(DEBOUNCE_MS * 2);

      expect(screen.getByText("Search for exercises")).toBeInTheDocument();
      expect(mockSearchExercises).not.toHaveBeenCalled();
    });

    it("waits for the debounce interval before searching", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([benchPress]));
      renderExerciseSearch();
      openPopover();

      type("bench");
      await advance(DEBOUNCE_MS - 1);

      expect(mockSearchExercises).not.toHaveBeenCalled();
      expect(screen.getByText("Search for exercises")).toBeInTheDocument();

      await advance(1);

      expect(mockSearchExercises).toHaveBeenCalledTimes(1);
      expect(mockSearchExercises).toHaveBeenCalledWith({ data: { search: "bench" } });
    });

    it("only searches for the final term when typing quickly", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([benchPress]));
      renderExerciseSearch();
      openPopover();

      type("b");
      await advance(DEBOUNCE_MS - 100);
      type("be");
      await advance(DEBOUNCE_MS - 100);
      type("ben");
      await advance(DEBOUNCE_MS - 100);

      expect(mockSearchExercises).not.toHaveBeenCalled();

      await advance(100);

      expect(mockSearchExercises).toHaveBeenCalledTimes(1);
      expect(mockSearchExercises).toHaveBeenCalledWith({ data: { search: "ben" } });
    });

    it("trims the search term", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([benchPress]));
      renderExerciseSearch();
      openPopover();

      await search("  bench  ");

      expect(mockSearchExercises).toHaveBeenCalledTimes(1);
      expect(mockSearchExercises).toHaveBeenCalledWith({ data: { search: "bench" } });
    });

    it("doesn't search for a whitespace-only term", async () => {
      renderExerciseSearch();
      openPopover();

      await search("   ");

      expect(mockSearchExercises).not.toHaveBeenCalled();
      expect(screen.getByText("Search for exercises")).toBeInTheDocument();
    });

    it("doesn't search again when only surrounding whitespace changes", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([benchPress]));
      renderExerciseSearch();
      openPopover();

      await search("bench");
      await search("bench ");

      expect(mockSearchExercises).toHaveBeenCalledTimes(1);
    });

    it("shows a searching message while the request is in flight", async () => {
      const request = deferred<Exercise[]>();
      mockSearchExercises.mockReturnValue(request.promise as ReturnType<typeof searchExercisesServerFn>);
      renderExerciseSearch();
      openPopover();

      await search("bench");

      expect(screen.getByText("Searching...")).toBeInTheDocument();
      expect(screen.queryByRole("option")).not.toBeInTheDocument();

      await act(async () => request.resolve(asExercises([benchPress])));
      await advance(0);

      expect(screen.queryByText("Searching...")).not.toBeInTheDocument();
      expect(getOptionNames()).toEqual(["Bench Press"]);
    });

    it("shows an empty message when the search finds nothing", async () => {
      mockSearchExercises.mockResolvedValue([]);
      renderExerciseSearch();
      openPopover();

      await search("zzz");

      expect(screen.getByText("No exercises found.")).toBeInTheDocument();
      expect(screen.queryByRole("option")).not.toBeInTheDocument();
    });

    it("keeps showing the previous results while a new search is in flight", async () => {
      const secondRequest = deferred<Exercise[]>();
      mockSearchExercises
        .mockResolvedValueOnce(asExercises([benchPress]))
        .mockReturnValueOnce(secondRequest.promise as ReturnType<typeof searchExercisesServerFn>);
      renderExerciseSearch();
      openPopover();

      await search("bench");
      expect(getOptionNames()).toEqual(["Bench Press"]);

      await search("row");

      expect(mockSearchExercises).toHaveBeenLastCalledWith({ data: { search: "row" } });
      expect(getOptionNames()).toEqual(["Bench Press"]);
      expect(screen.queryByText("Searching...")).not.toBeInTheDocument();

      await act(async () => secondRequest.resolve(asExercises([barbellRow])));
      await advance(0);

      expect(getOptionNames()).toEqual(["Barbell Row"]);
    });

    it("goes back to the prompt when the search term is cleared", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([benchPress]));
      renderExerciseSearch();
      openPopover();

      await search("bench");
      expect(getOptionNames()).toEqual(["Bench Press"]);

      await search("");

      expect(screen.queryByRole("option")).not.toBeInTheDocument();
      expect(screen.getByText("Search for exercises")).toBeInTheDocument();
    });
  });

  describe("results", () => {
    it("groups exercises under capitalized, alphabetized muscle group headings", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([chestFly, barbellRow, benchPress]));
      renderExerciseSearch();
      openPopover();

      await search("e");

      expect(getGroupHeadings()).toEqual(["Back", "Chest", "Chest, Triceps"]);
      expect(getOptionNames(getGroup("Back"))).toEqual(["Barbell Row"]);
      expect(getOptionNames(getGroup("Chest"))).toEqual(["Chest Fly"]);
      expect(getOptionNames(getGroup("Chest, Triceps"))).toEqual(["Bench Press"]);
    });

    it("sorts exercises by name within a group", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([chestFly, cableCrossover]));
      renderExerciseSearch();
      openPopover();

      await search("c");

      expect(getOptionNames(getGroup("Chest"))).toEqual(["Cable Crossover", "Chest Fly"]);
    });

    it("shows each exercise's muscle groups beneath its name", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([benchPress]));
      renderExerciseSearch();
      openPopover();

      await search("bench");

      expect(within(screen.getByRole("option")).getByText("Chest, Triceps")).toBeInTheDocument();
    });

    it("puts exercises with no muscle groups, or only unknown ones, under Ungrouped", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([plank, mysteryMove]));
      renderExerciseSearch();
      openPopover();

      await search("m");

      expect(getGroupHeadings()).toEqual(["Ungrouped"]);
      expect(getOptionNames()).toEqual(["Mystery Move", "Plank"]);
    });

    it("ignores unknown muscle groups when an exercise also has known ones", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([{ id: 20, name: "Dip", muscleGroups: [99, 2] }]));
      renderExerciseSearch();
      openPopover();

      await search("dip");

      expect(getGroupHeadings()).toEqual(["Triceps"]);
    });

    it("omits excluded exercises", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([chestFly, cableCrossover, barbellRow]));
      renderExerciseSearch({ excludeExercises: [chestFly.id, barbellRow.id] });
      openPopover();

      await search("c");

      expect(getGroupHeadings()).toEqual(["Chest"]);
      expect(getOptionNames()).toEqual(["Cable Crossover"]);
    });

    it("shows the empty message when every result is excluded", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([chestFly]));
      renderExerciseSearch({ excludeExercises: [chestFly.id] });
      openPopover();

      await search("fly");

      expect(screen.getByText("No exercises found.")).toBeInTheDocument();
      expect(screen.queryByRole("option")).not.toBeInTheDocument();
    });

    it("marks only the currently selected exercise with a check", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([chestFly, cableCrossover]));
      renderExerciseSearch({ selectedExercise: { id: chestFly.id, name: chestFly.name } });
      openPopover();

      await search("c");

      const [cableCrossoverOption, chestFlyOption] = screen.getAllByRole("option");
      expect(chestFlyOption.querySelector("svg")).toHaveClass("opacity-100");
      expect(cableCrossoverOption.querySelector("svg")).toHaveClass("opacity-0");
    });
  });

  describe("selecting", () => {
    it("calls onSelect with the exercise's id and name, and closes the popover", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([chestFly, cableCrossover]));
      const { onSelect } = renderExerciseSearch();
      openPopover();
      await search("c");

      fireEvent.click(screen.getByRole("option", { name: /Chest Fly/ }));

      expect(onSelect).toHaveBeenCalledTimes(1);
      expect(onSelect).toHaveBeenCalledWith({ id: chestFly.id, name: chestFly.name });
      expect(screen.queryByTestId("exercise-search-input")).not.toBeInTheDocument();
      expect(getTrigger()).toHaveAttribute("aria-expanded", "false");
    });

    it("selects the highlighted exercise when Enter is pressed", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([chestFly, cableCrossover]));
      const { onSelect } = renderExerciseSearch();
      openPopover();
      await search("c");

      fireEvent.keyDown(getSearchInput(), { key: "Enter" });

      expect(onSelect).toHaveBeenCalledTimes(1);
      expect(onSelect).toHaveBeenCalledWith({ id: cableCrossover.id, name: cableCrossover.name });
    });

    it("doesn't call onSelect when Enter is pressed with no results", async () => {
      mockSearchExercises.mockResolvedValue([]);
      const { onSelect } = renderExerciseSearch();
      openPopover();
      await search("zzz");

      fireEvent.keyDown(getSearchInput(), { key: "Enter" });

      expect(onSelect).not.toHaveBeenCalled();
      expect(getSearchInput()).toBeInTheDocument();
    });

    it("keeps the search term and results when the popover is reopened", async () => {
      mockSearchExercises.mockResolvedValue(asExercises([chestFly]));
      renderExerciseSearch();
      openPopover();
      await search("fly");

      fireEvent.click(screen.getByRole("option", { name: /Chest Fly/ }));
      openPopover();

      expect(getSearchInput()).toHaveValue("fly");
      expect(getOptionNames()).toEqual(["Chest Fly"]);
      expect(mockSearchExercises).toHaveBeenCalledTimes(1);
    });
  });
});
