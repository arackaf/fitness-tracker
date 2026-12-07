import { describe, expect, it } from "vitest";
import { add, divide } from "./math";

describe("Intro", () => {
  it("Is the simplest and dumbest possible test", () => {
    expect(5).toBe(5);
  });

  it("can add two numbers", () => {
    expect(add(1, 2)).toBe(3);
  });

  it("cannot divide by zero", () => {
    expect(() => divide(10, 0)).toThrow();
  });

  it("Rejects invalid numbers", () => {
    expect(add(NaN, 2)).toBe(NaN);
  });

  it("Rejects NaN", () => {
    expect(add(NaN, 2)).toBeNaN();
  });

  it("Throws on non-number arguments", () => {
    expect(() => add("1" as any, 2)).toThrow();
  });
});

function getObjectFromDatabase() {
  return {
    id: 1,
    name: "Adam",
    ssn: "999-22,8877",
    address: {
      street: "57 Elizabeth St",
      city: "Amsterdam",
      state: "NY",
      zip: "12010",
    },
  };
}

describe("Object matching", () => {
  it("can match an object", () => {
    expect(getObjectFromDatabase()).toMatchObject({ id: 1, name: "Adam" });
  });
});
