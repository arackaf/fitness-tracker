import { beforeEach, describe, expect, it, vi } from "vitest";
import { highestEarners } from "./user-utils";
import { getUsers, add } from "./library";

vi.mock("./library");

const mockedUsers = [
  { id: 1, name: "John", earnings: 100 },
  { id: 2, name: "Marc", earnings: 500 },
  { id: 3, name: "Jim", earnings: 300 },
];

describe("lesson 3", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("test 1", async () => {
    const result = await highestEarners();
  });

  it("Add function still works", () => {
    const sum = add(1, 2);
    expect(sum).toBe(3);
  });
});
