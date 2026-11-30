import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import { TodoBoard } from "./TodoBoard";

describe("TodoBoard", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the header", () => {
    render(<TodoBoard />);

    // screen.getByText("XXX");
    screen.getByText("RTL Todos");
    expect(screen.getByText("RTL Todos")).toBeTruthy();
    expect(screen.getByText("RTL Todos"));
  });
});
