// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, renderHook } from "@testing-library/react";
import { StrictMode } from "react";

import { useCallHistory } from "./useCallHistory";

const renderCallHistory = (initialValue: string) =>
  renderHook(({ value }) => useCallHistory(value), {
    initialProps: { value: initialValue },
    wrapper: StrictMode,
  });

describe("useCallHistory", () => {
  afterEach(() => {
    cleanup();
  });

  it("counts the initial value once", () => {
    const { result } = renderCallHistory("a");

    expect(result.current).toEqual({ a: 1 });
  });

  it("does not bump the count when re-rendered with the same value", () => {
    const { result, rerender } = renderCallHistory("a");

    rerender({ value: "a" });
    rerender({ value: "a" });

    expect(result.current).toEqual({ a: 1 });
  });

  it("adds a new value with a count of 1", () => {
    const { result, rerender } = renderCallHistory("a");

    rerender({ value: "b" });

    expect(result.current).toEqual({ a: 1, b: 1 });
  });

  it("bumps a value when switching back to it, and holds until it changes", () => {
    const { result, rerender } = renderCallHistory("a");

    rerender({ value: "b" });
    rerender({ value: "a" });
    expect(result.current).toEqual({ a: 2, b: 1 });

    rerender({ value: "a" });
    expect(result.current).toEqual({ a: 2, b: 1 });
  });

  it("ignores empty values entirely", () => {
    const { result, rerender } = renderCallHistory("");
    expect(result.current).toEqual({});

    rerender({ value: "a" });
    rerender({ value: "" });
    rerender({ value: "a" });

    expect(result.current).toEqual({ a: 1 });
  });
});
