import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { moduleState } from "./library";

describe("lesson 2 - Spies", () => {
  const incrementSpy = vi.spyOn(moduleState, "increment");
  const return42Spy = vi.spyOn(moduleState, "return42");
  const methodWithArgSpy = vi.spyOn(moduleState, "methodWithArg");

  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    moduleState.currentValue = 0;
  });

  it("Mock calling", () => {
    const result = moduleState.bumpTheValue();

    expect(result).toBe(1);
    expect(incrementSpy).toHaveBeenCalled();
    expect(incrementSpy).toHaveBeenCalledOnce();
    expect(incrementSpy).toHaveBeenCalledTimes(1);
  });

  it("toBeCalled can include multiple calls", () => {
    moduleState.increment();
    moduleState.increment();

    expect(incrementSpy).toHaveBeenCalled();
    expect(incrementSpy).toHaveBeenCalledTimes(2);
  });

  it("Mock calling with args", () => {
    const result = moduleState.methodWithArg(9);

    expect(result).toBe(10);
    expect(methodWithArgSpy).toHaveBeenCalledOnce();
    expect(methodWithArgSpy).toHaveBeenCalledWith(9);
  });

  it("Mock implementation", () => {
    return42Spy.mockImplementation(() => {
      return 99;
    });

    const result = moduleState.return42();

    expect(result).toBe(99);
  });
});
