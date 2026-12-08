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

  it("mockReset resets calls but keeps the implementation", () => {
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

describe("Mock clear called between tests automatically", () => {
  const mock = vi.fn();

  it("test 1", () => {
    mock.mockReturnValue(42);
    const val = mock();

    expect(val).toBe(42);
    expect(mock).toHaveBeenCalled();
  });

  it("test 1", () => {
    // Call history is resetted automatically!
    expect(mock).not.toHaveBeenCalled();

    const val = mock();

    // but NOT mocked return values
    expect(val).toBe(42);
    expect(mock).toHaveBeenCalled();
  });
});
