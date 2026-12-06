import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { ExerciseSearch, type SelectedExercise } from "./ExerciseSearch";
import type { MuscleGroup } from "./ExerciseSelector";

const { searchExercisesServerFn } = vi.hoisted(() => ({
  searchExercisesServerFn: vi.fn(),
}));

vi.mock("@/server-functions/exercises", () => ({
  searchExercisesServerFn,
  getExercisesServerFn: vi.fn(),
}));

const muscleGroups: MuscleGroup[] = [
  { id: 1, userId: "u1", name: "chest" },
  { id: 2, userId: "u1", name: "triceps" },
  { id: 3, userId: "u1", name: "back" },
];

const exercises = [
  { id: 10, name: "Push Up", muscleGroups: [2, 1] },
  { id: 11, name: "Bench Press", muscleGroups: [1, 2] },
  { id: 12, name: "Row", muscleGroups: [3] },
  { id: 13, name: "Mystery Move", muscleGroups: [] },
  { id: 14, name: "Unknown Group Move", muscleGroups: [999] },
];

type Props = Partial<React.ComponentProps<typeof ExerciseSearch>>;

const renderSearch = (props: Props = {}) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const onSelect = vi.fn<(exercise: SelectedExercise) => void>();

  render(
    <QueryClientProvider client={queryClient}>
      <ExerciseSearch muscleGroups={muscleGroups} onSelect={onSelect} {...props} />
    </QueryClientProvider>,
  );

  return { onSelect };
};

const openPopover = () => {
  fireEvent.click(screen.getByRole("combobox"));
  return screen.getByTestId("exercise-search-input");
};

const typeSearch = (value: string) => {
  const input = openPopover();
  fireEvent.change(input, { target: { value } });
  return input;
};

// Types and then jumps past the debounce delay
const searchFor = async (value: string) => {
  const input = typeSearch(value);
  await act(() => vi.advanceTimersByTimeAsync(300));
  return input;
};

describe("ExerciseSearch", () => {
  beforeEach(() => {
    // Fully manual clock by default, so debounce boundaries can be tested exactly
    vi.useFakeTimers();
    searchExercisesServerFn.mockReset();
    searchExercisesServerFn.mockResolvedValue(exercises);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("shows a placeholder label when nothing is selected", () => {
    renderSearch();
    expect(screen.getByRole("combobox")).toHaveTextContent("Select an exercise");
  });

  it("shows the selected exercise name in the trigger", () => {
    renderSearch({ selectedExercise: { id: 11, name: "Bench Press" } });
    expect(screen.getByRole("combobox")).toHaveTextContent("Bench Press");
  });

  it("prompts for a search and does not query before typing", () => {
    renderSearch();
    openPopover();

    expect(screen.getByText("Search for exercises")).toBeInTheDocument();
    expect(searchExercisesServerFn).not.toHaveBeenCalled();
  });

  it("debounces the search and sends the trimmed term", async () => {
    renderSearch();
    typeSearch("  pu  ");

    await act(() => vi.advanceTimersByTimeAsync(299));
    expect(searchExercisesServerFn).not.toHaveBeenCalled();

    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(searchExercisesServerFn).toHaveBeenCalledTimes(1);
    expect(searchExercisesServerFn).toHaveBeenCalledWith({ data: { search: "pu" } });
  });

  it("only searches once for rapid typing", async () => {
    renderSearch();
    const input = openPopover();

    fireEvent.change(input, { target: { value: "b" } });
    fireEvent.change(input, { target: { value: "be" } });
    fireEvent.change(input, { target: { value: "ben" } });

    await act(() => vi.advanceTimersByTimeAsync(1000));

    expect(searchExercisesServerFn).toHaveBeenCalledTimes(1);
    expect(searchExercisesServerFn).toHaveBeenCalledWith({ data: { search: "ben" } });
  });

  it("searches immediately on Enter without waiting for the debounce", () => {
    renderSearch();
    const input = typeSearch("row");

    fireEvent.keyDown(input, { key: "Enter" });

    expect(searchExercisesServerFn).toHaveBeenCalledWith({ data: { search: "row" } });
  });

  describe("search results", () => {
    beforeEach(() => {
      // These tests just need a search to run and resolve. shouldAdvanceTime lets the clock tick with
      // real time so RTL's findBy/waitFor polling and Radix's internal timers don't stall.
      vi.useRealTimers();
      vi.useFakeTimers({ shouldAdvanceTime: true });
    });

    it("groups results by capitalized, sorted muscle group names", async () => {
      renderSearch();
      await searchFor("x");

      await screen.findByText("Push Up");

      const headings = Array.from(document.querySelectorAll("[cmdk-group-heading]")).map(h => h.textContent);
      expect(headings).toEqual(["Back", "Chest, Triceps", "Ungrouped"]);
    });

    it("sorts options alphabetically within a group", async () => {
      renderSearch();
      await searchFor("x");

      await screen.findByText("Push Up");

      const group = screen.getByText("Chest, Triceps", { selector: "[cmdk-group-heading]" }).closest("[cmdk-group]")!;
      const names = within(group as HTMLElement)
        .getAllByRole("option")
        .map(o => o.querySelector("span")?.textContent);
      expect(names).toEqual(["Bench Press", "Push Up"]);
    });

    it("puts exercises with no known muscle groups under Ungrouped", async () => {
      renderSearch();
      await searchFor("x");

      await screen.findByText("Mystery Move");

      const group = screen.getByText("Ungrouped", { selector: "[cmdk-group-heading]" }).closest("[cmdk-group]")!;
      expect(within(group as HTMLElement).getByText("Mystery Move")).toBeInTheDocument();
      expect(within(group as HTMLElement).getByText("Unknown Group Move")).toBeInTheDocument();
    });

    it("omits excluded exercises", async () => {
      renderSearch({ excludeExercises: [10, 12] });
      await searchFor("x");

      await screen.findByText("Bench Press");

      expect(screen.queryByText("Push Up")).not.toBeInTheDocument();
      expect(screen.queryByText("Row")).not.toBeInTheDocument();
    });

    it("shows a no-results message when the search returns nothing", async () => {
      searchExercisesServerFn.mockResolvedValue([]);
      renderSearch();
      await searchFor("zzz");

      expect(await screen.findByText("No exercises found.")).toBeInTheDocument();
    });

    it("shows a searching message while the first request is in flight", async () => {
      searchExercisesServerFn.mockReturnValue(new Promise(() => {}));
      renderSearch();
      await searchFor("zzz");

      expect(await screen.findByText("Searching...")).toBeInTheDocument();
    });

    it("calls onSelect with the chosen exercise and closes the popover", async () => {
      const { onSelect } = renderSearch();
      await searchFor("x");

      fireEvent.click(await screen.findByText("Row"));

      expect(onSelect).toHaveBeenCalledWith({ id: 12, name: "Row" });
      await waitFor(() => expect(screen.queryByTestId("exercise-search-input")).not.toBeInTheDocument());
    });

    it("marks the selected exercise with a visible check", async () => {
      renderSearch({ selectedExercise: { id: 12, name: "Row" } });
      await searchFor("x");

      const rowOption = (await screen.findByText("Row", { selector: "[role=option] span" })).closest("[role=option]")!;
      const pushOption = screen.getByText("Push Up").closest("[role=option]")!;

      expect(rowOption.querySelector("svg")).toHaveClass("opacity-100");
      expect(pushOption.querySelector("svg")).toHaveClass("opacity-0");
    });
  });

  it("renders a hidden input holding the selected id", () => {
    const { container } = render(
      <QueryClientProvider client={new QueryClient()}>
        <ExerciseSearch muscleGroups={muscleGroups} onSelect={vi.fn()} selectedExercise={{ id: 42, name: "X" }} />
      </QueryClientProvider>,
    );

    expect(container.querySelector("input[readonly]")).toHaveValue("42");
  });
});
