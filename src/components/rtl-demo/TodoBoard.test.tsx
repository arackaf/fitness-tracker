import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import { TodoBoard } from "./TodoBoard";

describe("TodoBoard", () => {
  afterEach(() => {
    cleanup();
  });

  it("Renders the header", () => {
    render(<TodoBoard />);

    expect(() => screen.getByText("XXX")).toThrow();
    screen.getByText("RTL Todos");
    expect(screen.getByText("RTL Todos")).toBeTruthy();
    expect(screen.getByText("RTL Todos")).toBeInTheDocument();
  });
});
