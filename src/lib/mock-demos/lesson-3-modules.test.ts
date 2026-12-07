import { beforeEach, describe, expect, it, vi } from "vitest";
import { highestEarners } from "./user-utils";
import { getUsers } from "./library";

vi.mock("./library");

describe("lesson 3", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    vi.mocked(getUsers).mockReturnValue(
      Promise.resolve([
        { id: 1, name: "John", earnings: 100 },
        { id: 2, name: "Marc", earnings: 500 },
        { id: 3, name: "Jim", earnings: 300 },
      ]),
    );
  });

  it("test 1", async () => {
    const result = await highestEarners();

    expect(vi.mocked(getUsers)).toHaveBeenCalled();
    expect(result).toEqual([{ id: 2, name: "Marc", earnings: 500 }]);
  });
});
