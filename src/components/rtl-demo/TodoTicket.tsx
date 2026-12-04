import { useState } from "react";
import { PencilIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TODO_STATUSES, type Todo, type TodoStatus } from "./types";

type Props = {
  todo: Todo;
  onStatusChange: (id: number, status: TodoStatus) => void;
};

export function TodoTicket({ todo, onStatusChange }: Props) {
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<TodoStatus>(todo.status);

  const startEditing = () => {
    setStatus(todo.status);
    setEditing(true);
  };

  const save = () => {
    onStatusChange(todo.id, status);
    setEditing(false);
  };

  return (
    <div className="flex flex-col gap-2 rounded-md border p-3" data-testid={`todo-${todo.id}`}>
      <h3 className="font-semibold">{todo.name}</h3>
      {todo.description ? <p className="truncate text-sm text-muted-foreground">{todo.description}</p> : null}

      <div className="flex items-center gap-2">
        {editing ? (
          <>
            <Select value={status} onValueChange={value => setStatus(value as TodoStatus)}>
              <SelectTrigger aria-label="Status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TODO_STATUSES.map(s => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button size="sm" onClick={save}>
              Save
            </Button>
          </>
        ) : (
          <>
            <span className="text-xs font-medium">{todo.status}</span>
            <Button variant="ghost" size="icon-sm" className="ml-auto" aria-label="Edit status" onClick={startEditing}>
              <PencilIcon />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
