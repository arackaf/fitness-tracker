import { beforeEach, describe, expect, it, vi } from "vitest";
import { highestEarners } from "./user-utils";

vi.mock("./library", async () => {
  return {
    ...(await vi.importActual("./library")),
    getUsers: vi.fn(),
  };
});

import { add, getUsers, highestEarnersBad } from "./library";

const mockedUsers = [
  { id: 1, name: "John", earnings: 100 },
  { id: 2, name: "Marc", earnings: 500 },
  { id: 3, name: "Jim", earnings: 300 },
];

describe("lesson 3", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    vi.mocked(getUsers).mockReturnValue(Promise.resolve(mockedUsers));
  });

  it("test 1", async () => {
    const result = await highestEarners();

    expect(vi.mocked(getUsers)).toHaveBeenCalled();
    expect(result).toEqual([{ id: 2, name: "Marc", earnings: 500 }]);
  });

  it("Add function still works", () => {
    const sum = add(1, 2);
    expect(sum).toBe(3);
  });

  it.skip("test 2", async () => {
    getUsers.mockReturnValue(Promise.resolve(mockedUsers));
    const result = await highestEarnersBad();

    expect(vi.mocked(getUsers)).toHaveBeenCalled();
    expect(result).toEqual([{ id: 2, name: "Marc", earnings: 500 }]);
  });
});
