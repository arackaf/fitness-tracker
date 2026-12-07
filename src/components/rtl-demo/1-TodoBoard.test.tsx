import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...rest }: { to: string; children: React.ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { TodoBoard } from "./TodoBoard";
import type { TodoStatus } from "./types";

async function renderTodoBoard() {
  return render(<TodoBoard />);
}

describe("TodoBoard", () => {
  afterEach(() => {
    cleanup();
  });

  it("Renders the header", async () => {
    await renderTodoBoard();

    screen.getByText("RTL Todos");
    expect(() => screen.getByText("XXX")).toThrow();
    expect(screen.getByText("RTL Todos")).toBeTruthy();
    expect(screen.getByText("RTL Todos")).toBeInTheDocument();
  });

  it("Disables save when the name is empty", async () => {
    await renderTodoBoard();

    fireEvent.click(screen.getByRole("button", { name: "New Todo" }));

    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    expect(within(screen.getByRole("dialog")).getByRole("button", { name: "Save" })).toBeDisabled();

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("button", { name: "Save" })).toBeDisabled();
  });

  it("Adds a new todo to the matching status column", async () => {
    await renderTodoBoard();

    fireEvent.click(screen.getByRole("button", { name: "New Todo" }));
    const dialog = screen.getByRole("dialog");

    fireEvent.change(within(dialog).getByLabelText("Name"), { target: { value: "Write tests" } });

    fireEvent.keyDown(within(dialog).getByRole("combobox", { name: "Status" }), { key: "Enter" });
    fireEvent.keyDown(screen.getByRole("option", { name: "IN-PROGRESS" }), { key: "Enter" });

    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "IN-PROGRESS" })).getByText("Write tests")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "PENDING" })).queryByText("Write tests")).not.toBeInTheDocument();
  });

  it("Renders a Home link to /", async () => {
    await renderTodoBoard();

    const link = screen.getByRole("link", { name: "Home" });
    expect(link).toHaveAttribute("href", "/");
  });

  function addTodo(name: string, status: TodoStatus) {
    fireEvent.click(screen.getByRole("button", { name: "New Todo" }));
    const dialog = screen.getByRole("dialog");

    fireEvent.change(within(dialog).getByLabelText("Name"), { target: { value: name } });

    fireEvent.keyDown(within(dialog).getByRole("combobox", { name: "Status" }), { key: "Enter" });
    fireEvent.keyDown(screen.getByRole("option", { name: status }), { key: "Enter" });

    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));
  }

  it("Moves a todo to the new status column after editing its status", async () => {
    await renderTodoBoard();

    addTodo("Write tests", "PENDING");

    const pending = screen.getByRole("region", { name: "PENDING" });
    expect(within(pending).getByText("Write tests")).toBeInTheDocument();

    fireEvent.click(within(pending).getByRole("button", { name: "Edit status" }));
    fireEvent.keyDown(within(pending).getByRole("combobox", { name: "Status" }), { key: "Enter" });
    fireEvent.keyDown(screen.getByRole("option", { name: "DONE" }), { key: "Enter" });
    fireEvent.click(within(pending).getByRole("button", { name: "Save" }));

    expect(within(screen.getByRole("region", { name: "DONE" })).getByText("Write tests")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "PENDING" })).queryByText("Write tests")).not.toBeInTheDocument();
  });
});
