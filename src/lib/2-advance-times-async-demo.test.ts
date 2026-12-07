import { beforeEach, describe, expect, it, vi } from "vitest";

function foo(timeout: number) {
  const result = {
    status: "pending",
  };
  setTimeout(async () => {
    result.status = "loading";
    await Promise.resolve();
    result.status = "complete";
  }, timeout);

  return result;
}

describe("demo async", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it("sync - which is wrong", () => {
    const obj = foo(1000);

    vi.advanceTimersByTime(1000);

    expect(obj.status).toBe("loading");
  });

  it("async", async () => {
    const obj = foo(1000);

    await vi.advanceTimersByTimeAsync(1000);

    expect(obj.status).toBe("complete");
  });
});
