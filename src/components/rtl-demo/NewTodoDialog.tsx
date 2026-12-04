import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TODO_STATUSES, type Todo, type TodoStatus } from "./types";

type Props = {
  onSave: (todo: Omit<Todo, "id">) => void;
};

export function NewTodoDialog({ onSave }: Props) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TodoStatus>("PENDING");

  const reset = () => {
    setName("");
    setDescription("");
    setStatus("PENDING");
  };

  const save = () => {
    if (!name.trim()) {
      return;
    }
    onSave({ name: name.trim(), description, status });
    reset();
    setOpen(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={next => {
        setOpen(next);
        if (!next) {
          reset();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button>New Todo</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Todo</DialogTitle>
        </DialogHeader>

        <form
          className="flex flex-col gap-3"
          onSubmit={e => {
            e.preventDefault();
            save();
          }}
        >
          <label className="flex flex-col gap-1 text-sm">
            Name
            <Input value={name} onChange={e => setName(e.target.value)} required />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            Description
            <Textarea value={description} onChange={e => setDescription(e.target.value)} />
          </label>

          <div className="flex flex-col gap-1 text-sm">
            <span>Status</span>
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
          </div>

          <DialogFooter>
            <Button type="submit" disabled={!name.trim()}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
