import { beforeEach, describe, expect, it, vi } from "vitest";

const { fn } = vi;

function callIt(f: Function, value?: any) {
  f(value);
}

function dontCallIt(f: Function) {}

describe("lesson 1", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("Mock calling", () => {
    const f = fn();

    dontCallIt(f);

    expect(f).not.toHaveBeenCalled();

    callIt(f);

    expect(f).toHaveBeenCalled();
    expect(f).toHaveBeenCalledOnce();
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("toBeCalled can include multiple calls", () => {
    const f = fn();

    callIt(f);
    callIt(f);

    expect(f).toHaveBeenCalled();
    expect(f).toHaveBeenCalledTimes(2);
  });

  it("Mock calling with args", () => {
    const f = fn();

    callIt(f, 12);

    expect(f).toHaveBeenCalled();
    expect(f).toHaveBeenCalledWith(12);
    expect(f).not.toHaveBeenCalledWith(13);
  });

  it("Mock implementation", () => {
    const f = fn();

    f.mockImplementation(() => {
      return 42;
    });

    const value = f();

    expect(value).toBe(42);
  });
});
