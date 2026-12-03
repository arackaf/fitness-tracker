import { describe, expect, it, vi } from "vitest";

describe("mock cleanup", () => {
  it("mockClear resets calls but keeps the implementation", () => {
    const mock = vi.fn();
    mock.mockImplementation(() => 42);

    const value = mock();

    expect(value).toBe(42);
    expect(mock).toHaveBeenCalled();

    mock.mockClear();

    expect(mock).not.toHaveBeenCalled();
    expect(mock()).toBe(42);

    const value2 = mock();

    expect(value2).toBe(42);
    expect(mock).toHaveBeenCalled();
  });

  it("mockClear resets calls but keeps the implementation", () => {
    const mock = vi.fn(() => 99);
    mock.mockImplementation(() => 42);

    const value = mock();

    expect(value).toBe(42);
    expect(mock).toHaveBeenCalled();

    mock.mockReset();

    expect(mock).not.toHaveBeenCalled();
    expect(mock()).toBe(99);

    const value2 = mock();

    expect(value2).toBe(99);
    expect(mock).toHaveBeenCalled();
  });
});

describe("mock cleanup 2", () => {
  it("mockClear resets calls but keeps the implementation", () => {
    const mock = vi.fn();
    mock.mockImplementation(() => 42);

    const value = mock();

    expect(value).toBe(42);
    expect(mock).toHaveBeenCalled();

    vi.clearAllMocks();

    expect(mock).not.toHaveBeenCalled();
    expect(mock()).toBe(42);

    const value2 = mock();

    expect(value2).toBe(42);
    expect(mock).toHaveBeenCalled();
  });

  it("mockClear resets calls but keeps the implementation", () => {
    const mock = vi.fn(() => 99);
    mock.mockImplementation(() => 42);

    const value = mock();

    expect(value).toBe(42);
    expect(mock).toHaveBeenCalled();

    vi.resetAllMocks();

    expect(mock).not.toHaveBeenCalled();
    expect(mock()).toBe(99);

    const value2 = mock();

    expect(value2).toBe(99);
    expect(mock).toHaveBeenCalled();
  });
});
