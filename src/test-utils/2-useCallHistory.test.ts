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
    // todo
  });

  it("does not bump the count when re-rendered with the same value", () => {
    // todo
  });

  it("adds a new value with a count of 1", () => {
    // todo
  });
});
