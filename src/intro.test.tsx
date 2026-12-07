import { describe, expect, it } from "vitest";
import { add, divide } from "./math";

/* 
  TODO:

    Show test scripts
    Show key shortcuts in watch mode

    Key	Action
      a	Rerun all tests
  Enter	Rerun tests
      f	Rerun only failed tests
      p	Filter by test filename
      t	Filter by test name (regular expression)
      u	Update failed snapshots
      h	Display help
      q	Quit watch mode
*/

describe("Intro", () => {
  it.skip("Is the simplest and dumbest possible test", () => {
    // todo
  });

  it("can add two numbers", () => {
    // todo
  });

  it("cannot divide by zero", () => {
    // todo
  });

  it("Rejects invalid numbers", () => {
    // todo
  });

  it("Rejects NaN", () => {
    // todo
  });

  it("Throws on non-number arguments", () => {
    // todo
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
    // todo
  });
});
