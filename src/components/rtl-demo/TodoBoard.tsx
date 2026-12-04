import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";

import { NewTodoDialog } from "./NewTodoDialog";
import { TodoTicket } from "./TodoTicket";
import { TODO_STATUSES, type Todo, type TodoStatus } from "./types";

export function TodoBoard() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const nextId = useRef(1);

  const addTodo = (todo: Omit<Todo, "id">) => {
    const id = nextId.current++;
    setTodos(current => [...current, { ...todo, id }]);
  };

  const updateStatus = (id: number, status: TodoStatus) => {
    setTodos(current => current.map(t => (t.id === id ? { ...t, status } : t)));
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <Link to="/">Home</Link>
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold">RTL Todos</h1>
        <NewTodoDialog onSave={addTodo} />
      </div>

      <div className="flex gap-4">
        {TODO_STATUSES.map(status => (
          <section key={status} className="flex flex-1 flex-col gap-2" aria-label={status}>
            <h2 className="font-semibold">{status}</h2>
            {todos
              .filter(t => t.status === status)
              .map(todo => (
                <TodoTicket key={todo.id} todo={todo} onStatusChange={updateStatus} />
              ))}
          </section>
        ))}
      </div>
    </div>
  );
}
