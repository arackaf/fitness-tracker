import type { ComponentProps } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Exercise } from "@/data/types";
import { searchExercisesServerFn } from "@/server-functions/exercises";

import { ExerciseSearch } from "./ExerciseSearch";
import type { MuscleGroup } from "./ExerciseSelector";

vi.mock("@/server-functions/exercises", () => ({
  getExercisesServerFn: vi.fn(),
  searchExercisesServerFn: vi.fn(),
}));

const searchMock = vi.mocked(searchExercisesServerFn);

const DEBOUNCE_MS = 300;

const muscleGroups: MuscleGroup[] = [
  { id: 1, userId: "user-1", name: "chest" },
  { id: 2, userId: "user-1", name: "triceps" },
  { id: 3, userId: "user-1", name: "back" },
];

const exercise = (id: number, name: string, muscleGroups: number[] = []): Exercise => ({
  id,
  userId: "user-1",
  name,
  description: null,
  muscleGroups,
  isCompound: null,
  isBodyweight: null,
  executionType: "reps" as Exercise["executionType"],
});

type Props = ComponentProps<typeof ExerciseSearch>;

const renderSearch = (props: Partial<Props> = {}) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const onSelect = vi.fn<Props["onSelect"]>();

  const utils = render(
    <QueryClientProvider client={queryClient}>
      <ExerciseSearch muscleGroups={muscleGroups} onSelect={onSelect} {...props} />
    </QueryClientProvider>,
  );

  return { ...utils, onSelect };
};

const getTrigger = () => screen.getByRole("combobox", { expanded: false });
const openPopover = () => fireEvent.click(screen.getByRole("combobox"));
const getInput = () => screen.getByTestId("exercise-search-input");
const type = (value: string) => fireEvent.change(getInput(), { target: { value } });
const pressEnter = () => fireEvent.keyDown(getInput(), { key: "Enter" });

/** Opens the popover, types a term and submits it with Enter (skipping the debounce). */
const search = (term: string) => {
  openPopover();
  type(term);
  pressEnter();
};

const getGroupHeadings = () =>
  Array.from(document.querySelectorAll("[cmdk-group-heading]")).map(heading => heading.textContent);

const getOptionNames = () => screen.getAllByRole("option").map(option => option.querySelector("span")?.textContent);

beforeEach(() => {
  searchMock.mockReset();
  searchMock.mockResolvedValue([]);
});

// Vitest globals are off, so Testing Library's automatic cleanup doesn't register itself
afterEach(cleanup);

describe("ExerciseSearch", () => {
  describe("trigger", () => {
    it("shows a placeholder and an empty hidden value when nothing is selected", () => {
      const { container } = renderSearch();

      expect(getTrigger()).toHaveTextContent("Select an exercise");
      expect(container.querySelector("input.sr-only")).toHaveValue("");
    });

    it("shows the selected exercise name and exposes its id in the hidden input", () => {
      const { container } = renderSearch({ selectedExercise: { id: 42, name: "Bench Press" } });

      expect(getTrigger()).toHaveTextContent("Bench Press");
      expect(container.querySelector("input.sr-only")).toHaveValue("42");
    });

    it("merges a custom className onto the trigger", () => {
      renderSearch({ className: "my-custom-class" });

      expect(getTrigger()).toHaveClass("my-custom-class");
    });

    it("opens the popover with a prompt and does not search until something is typed", () => {
      renderSearch();
      expect(screen.queryByTestId("exercise-search-input")).not.toBeInTheDocument();

      openPopover();

      expect(getInput()).toBeInTheDocument();
      expect(screen.getByText("Search for exercises")).toBeInTheDocument();
      expect(searchMock).not.toHaveBeenCalled();
    });
  });

  describe("debounced searching", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

    it("waits for the debounce interval before searching", async () => {
      renderSearch();
      openPopover();

      type("bench");
      await advance(DEBOUNCE_MS - 1);
      expect(searchMock).not.toHaveBeenCalled();

      await advance(1);
      expect(searchMock).toHaveBeenCalledTimes(1);
      expect(searchMock).toHaveBeenCalledWith({ data: { search: "bench" } });
    });

    it("only searches for the latest value when typing quickly", async () => {
      renderSearch();
      openPopover();

      type("b");
      await advance(DEBOUNCE_MS - 100);
      type("be");
      await advance(DEBOUNCE_MS - 100);
      type("ben");
      await advance(DEBOUNCE_MS - 1);
      expect(searchMock).not.toHaveBeenCalled();

      await advance(1);
      expect(searchMock).toHaveBeenCalledTimes(1);
      expect(searchMock).toHaveBeenCalledWith({ data: { search: "ben" } });
    });

    it("trims the search term", async () => {
      renderSearch();
      openPopover();

      type("  bench  ");
      await advance(DEBOUNCE_MS);

      expect(searchMock).toHaveBeenCalledWith({ data: { search: "bench" } });
    });

    it("does not search for whitespace-only input", async () => {
      renderSearch();
      openPopover();

      type("   ");
      await advance(DEBOUNCE_MS * 2);

      expect(searchMock).not.toHaveBeenCalled();
      expect(screen.getByText("Search for exercises")).toBeInTheDocument();
    });

    it("searches immediately when Enter is pressed before the debounce fires", async () => {
      renderSearch();
      openPopover();

      type("bench");
      pressEnter();
      await advance(0);
      expect(searchMock).toHaveBeenCalledTimes(1);
      expect(searchMock).toHaveBeenCalledWith({ data: { search: "bench" } });

      // The pending debounce must not trigger a second search
      await advance(DEBOUNCE_MS * 2);
      expect(searchMock).toHaveBeenCalledTimes(1);
    });

    it("clears the results when the input is emptied", async () => {
      searchMock.mockResolvedValue([exercise(1, "Bench Press", [1])]);
      renderSearch();
      openPopover();

      type("bench");
      await advance(DEBOUNCE_MS);
      // React Query delivers results on a timer of its own
      await advance(1);
      expect(screen.getByRole("option", { name: /Bench Press/ })).toBeInTheDocument();

      type("");
      await advance(DEBOUNCE_MS);

      expect(screen.queryByRole("option")).not.toBeInTheDocument();
      expect(screen.getByText("Search for exercises")).toBeInTheDocument();
    });
  });

  describe("status messages", () => {
    it("shows a searching message while the request is in flight", async () => {
      searchMock.mockReturnValue(new Promise(() => {}));
      renderSearch();

      search("bench");

      expect(await screen.findByText("Searching...")).toBeInTheDocument();
    });

    it("shows an empty message when the search has no results", async () => {
      renderSearch();

      search("zzz");

      expect(await screen.findByText("No exercises found.")).toBeInTheDocument();
    });

    it("shows an empty message when every result is excluded", async () => {
      searchMock.mockResolvedValue([exercise(1, "Bench Press", [1])]);
      renderSearch({ excludeExercises: [1] });

      search("bench");

      expect(await screen.findByText("No exercises found.")).toBeInTheDocument();
      expect(screen.queryByRole("option")).not.toBeInTheDocument();
    });

    it("keeps showing the previous results while a new search is loading", async () => {
      searchMock.mockResolvedValueOnce([exercise(1, "Bench Press", [1])]);
      renderSearch();

      search("bench");
      expect(await screen.findByRole("option", { name: /Bench Press/ })).toBeInTheDocument();

      searchMock.mockReturnValueOnce(new Promise(() => {}));
      type("bench press");
      pressEnter();

      await waitFor(() => expect(searchMock).toHaveBeenCalledTimes(2));
      expect(screen.getByRole("option", { name: /Bench Press/ })).toBeInTheDocument();
      expect(screen.queryByText("Searching...")).not.toBeInTheDocument();
    });
  });

  describe("results", () => {
    it("groups results by capitalized muscle group, with groups and options sorted alphabetically", async () => {
      searchMock.mockResolvedValue([
        exercise(1, "Push Up", [1]),
        exercise(2, "Pull Up", [3]),
        exercise(3, "Bench Press", [1]),
      ]);
      renderSearch();

      search("p");

      await screen.findAllByRole("option");
      expect(getGroupHeadings()).toEqual(["Back", "Chest"]);
      expect(getOptionNames()).toEqual(["Pull Up", "Bench Press", "Push Up"]);
    });

    it("joins multiple muscle groups into a single sorted label", async () => {
      searchMock.mockResolvedValue([exercise(1, "Dips", [2, 1])]);
      renderSearch();

      search("dips");

      const option = await screen.findByRole("option", { name: /Dips/ });
      expect(getGroupHeadings()).toEqual(["Chest, Triceps"]);
      expect(within(option).getByText("Chest, Triceps")).toBeInTheDocument();
    });

    it("puts exercises with no muscle groups, or only unknown ones, under Ungrouped", async () => {
      searchMock.mockResolvedValue([exercise(1, "Plank", []), exercise(2, "Mystery Move", [999])]);
      renderSearch();

      search("m");

      await screen.findAllByRole("option");
      expect(getGroupHeadings()).toEqual(["Ungrouped"]);
      expect(getOptionNames()).toEqual(["Mystery Move", "Plank"]);
    });

    it("ignores unknown muscle group ids when the exercise also has known ones", async () => {
      searchMock.mockResolvedValue([exercise(1, "Bench Press", [1, 999])]);
      renderSearch();

      search("bench");

      await screen.findByRole("option", { name: /Bench Press/ });
      expect(getGroupHeadings()).toEqual(["Chest"]);
    });

    it("omits excluded exercises", async () => {
      searchMock.mockResolvedValue([exercise(1, "Bench Press", [1]), exercise(2, "Push Up", [1])]);
      renderSearch({ excludeExercises: [1] });

      search("p");

      expect(await screen.findByRole("option", { name: /Push Up/ })).toBeInTheDocument();
      expect(screen.queryByRole("option", { name: /Bench Press/ })).not.toBeInTheDocument();
    });

    it("shows a check mark only on the currently selected exercise", async () => {
      searchMock.mockResolvedValue([exercise(1, "Bench Press", [1]), exercise(2, "Push Up", [1])]);
      renderSearch({ selectedExercise: { id: 2, name: "Push Up" } });

      search("p");

      const selected = await screen.findByRole("option", { name: /Push Up/ });
      const unselected = screen.getByRole("option", { name: /Bench Press/ });
      expect(selected.querySelector("svg")).toHaveClass("opacity-100");
      expect(unselected.querySelector("svg")).toHaveClass("opacity-0");
    });
  });

  describe("selecting", () => {
    it("calls onSelect with the exercise id and name and closes the popover when an option is clicked", async () => {
      searchMock.mockResolvedValue([exercise(1, "Bench Press", [1]), exercise(2, "Push Up", [1])]);
      const { onSelect } = renderSearch();

      search("p");
      fireEvent.click(await screen.findByRole("option", { name: /Push Up/ }));

      expect(onSelect).toHaveBeenCalledTimes(1);
      expect(onSelect).toHaveBeenCalledWith({ id: 2, name: "Push Up" });
      await waitFor(() => expect(screen.queryByTestId("exercise-search-input")).not.toBeInTheDocument());
    });

    it("selects the highlighted option when Enter is pressed after the search has caught up", async () => {
      searchMock.mockResolvedValue([exercise(1, "Bench Press", [1])]);
      const { onSelect } = renderSearch();

      search("bench");
      const option = await screen.findByRole("option", { name: /Bench Press/ });
      await waitFor(() => expect(option).toHaveAttribute("aria-selected", "true"));

      pressEnter();

      expect(onSelect).toHaveBeenCalledWith({ id: 1, name: "Bench Press" });
      expect(searchMock).toHaveBeenCalledTimes(1);
    });

    it("does not select anything when Enter is used to submit a new search term", async () => {
      searchMock.mockResolvedValueOnce([exercise(1, "Bench Press", [1])]);
      const { onSelect } = renderSearch();

      search("bench");
      const option = await screen.findByRole("option", { name: /Bench Press/ });
      await waitFor(() => expect(option).toHaveAttribute("aria-selected", "true"));

      type("bench press");
      pressEnter();

      await waitFor(() => expect(searchMock).toHaveBeenCalledTimes(2));
      expect(onSelect).not.toHaveBeenCalled();
    });
  });
});
