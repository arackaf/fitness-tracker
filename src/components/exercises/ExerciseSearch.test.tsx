import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { ExerciseSearch } from "./ExerciseSearch";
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

const searchResults = [
  { id: 10, name: "Bench Press", muscleGroups: [2, 1] },
  { id: 11, name: "Arnold Dip", muscleGroups: [1, 2] },
  { id: 12, name: "Barbell Row", muscleGroups: [3] },
  { id: 13, name: "Burpee", muscleGroups: [] },
  { id: 14, name: "Excluded Thing", muscleGroups: [3] },
  { id: 15, name: "Unknown Group Lift", muscleGroups: [999] },
];

const renderSearch = (props: Partial<Parameters<typeof ExerciseSearch>[0]> = {}) => {
  const onSelect = vi.fn();
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const utils = render(
    <QueryClientProvider client={queryClient}>
      <ExerciseSearch muscleGroups={muscleGroups} onSelect={onSelect} {...props} />
    </QueryClientProvider>,
  );
  return { ...utils, onSelect };
};

const openPopover = () => {
  fireEvent.click(screen.getByRole("combobox"));
};

const typeSearch = (value: string) => {
  fireEvent.change(screen.getByTestId("exercise-search-input"), { target: { value } });
};

beforeEach(() => {
  searchExercisesServerFn.mockReset();
  searchExercisesServerFn.mockResolvedValue(searchResults);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("ExerciseSearch - rendering", () => {
  it("shows a placeholder when nothing is selected", () => {
    renderSearch();
    expect(screen.getByRole("combobox")).toHaveTextContent("Select an exercise");
  });

  it("shows the selected exercise and mirrors its id into the hidden input", () => {
    const { container } = renderSearch({ selectedExercise: { id: 10, name: "Bench Press" } });
    expect(screen.getByRole("combobox")).toHaveTextContent("Bench Press");
    expect(container.querySelector("input.sr-only")).toHaveValue("10");
  });

  it("prompts for a search and does not query when opened with no input", () => {
    renderSearch();
    openPopover();
    expect(screen.getByText("Search for exercises")).toBeInTheDocument();
    expect(searchExercisesServerFn).not.toHaveBeenCalled();
  });
});

describe("ExerciseSearch - debounce timing", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it("waits 300ms after typing before searching, with a trimmed term", () => {
    renderSearch();
    openPopover();
    typeSearch("  bench  ");

    act(() => vi.advanceTimersByTime(299));
    expect(searchExercisesServerFn).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(searchExercisesServerFn).toHaveBeenCalledTimes(1);
    expect(searchExercisesServerFn).toHaveBeenCalledWith({ data: { search: "bench" } });
  });

  it("restarts the debounce on each keystroke", () => {
    renderSearch();
    openPopover();

    typeSearch("b");
    act(() => vi.advanceTimersByTime(200));
    typeSearch("be");
    act(() => vi.advanceTimersByTime(200));
    expect(searchExercisesServerFn).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(100));
    expect(searchExercisesServerFn).toHaveBeenCalledTimes(1);
    expect(searchExercisesServerFn).toHaveBeenCalledWith({ data: { search: "be" } });
  });

  it("searches immediately on Enter without waiting for the debounce", () => {
    renderSearch();
    openPopover();
    typeSearch("row");

    fireEvent.keyDown(screen.getByTestId("exercise-search-input"), { key: "Enter" });
    act(() => vi.advanceTimersByTime(0));
    expect(searchExercisesServerFn).toHaveBeenCalledTimes(1);
    expect(searchExercisesServerFn).toHaveBeenCalledWith({ data: { search: "row" } });

    // the pending debounce must not trigger a second search
    act(() => vi.advanceTimersByTime(500));
    expect(searchExercisesServerFn).toHaveBeenCalledTimes(1);
  });

  it("does not search for whitespace-only input", () => {
    renderSearch();
    openPopover();
    typeSearch("   ");
    act(() => vi.advanceTimersByTime(1000));
    expect(searchExercisesServerFn).not.toHaveBeenCalled();
    expect(screen.getByText("Search for exercises")).toBeInTheDocument();
  });
});

describe("ExerciseSearch - results UI", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  const search = async (term: string) => {
    openPopover();
    typeSearch(term);
    act(() => vi.advanceTimersByTime(300));
  };

  it("groups results by capitalized, sorted muscle group names and sorts options", async () => {
    renderSearch({ excludeExercises: [14] });
    await search("b");

    await screen.findByText("Bench Press");

    const headings = Array.from(document.querySelectorAll("[cmdk-group-heading]")).map(h => h.textContent);
    expect(headings).toEqual(["Back", "Chest, Triceps", "Ungrouped"]);

    const optionNames = screen.getAllByRole("option").map(o => o.querySelector("span")?.textContent);
    expect(optionNames).toEqual(["Barbell Row", "Arnold Dip", "Bench Press", "Burpee", "Unknown Group Lift"]);

    expect(screen.getAllByText("Chest, Triceps").length).toBeGreaterThan(1);
    expect(screen.queryByText("Excluded Thing")).not.toBeInTheDocument();
  });

  it("marks the currently selected exercise", async () => {
    renderSearch({ selectedExercise: { id: 12, name: "Barbell Row" } });
    await search("b");

    const selected = (await screen.findByText("Barbell Row", { selector: "[role=option] span" })).closest(
      "[role=option]",
    )!;
    expect(selected.querySelector("svg")).toHaveClass("opacity-100");

    const other = screen.getByText("Burpee").closest("[role=option]")!;
    expect(other.querySelector("svg")).toHaveClass("opacity-0");
  });

  it("calls onSelect with the chosen exercise and closes the popover", async () => {
    const { onSelect } = renderSearch();
    await search("b");

    fireEvent.click(await screen.findByText("Burpee"));

    expect(onSelect).toHaveBeenCalledWith({ id: 13, name: "Burpee" });
    expect(screen.queryByTestId("exercise-search-input")).not.toBeInTheDocument();
  });

  it("shows a searching message while the request is in flight", async () => {
    searchExercisesServerFn.mockReturnValue(new Promise(() => {}));
    renderSearch();
    await search("b");

    expect(await screen.findByText("Searching...")).toBeInTheDocument();
  });

  it("shows a no-results message when nothing matches", async () => {
    searchExercisesServerFn.mockResolvedValue([]);
    renderSearch();
    await search("zzz");

    expect(await screen.findByText("No exercises found.")).toBeInTheDocument();
  });

  it("shows no-results when every result is excluded", async () => {
    searchExercisesServerFn.mockResolvedValue([{ id: 14, name: "Excluded Thing", muscleGroups: [3] }]);
    renderSearch({ excludeExercises: [14] });
    await search("ex");

    expect(await screen.findByText("No exercises found.")).toBeInTheDocument();
  });
});
