export const TODO_STATUSES = ["PENDING", "IN-PROGRESS", "DONE"] as const;

export type TodoStatus = (typeof TODO_STATUSES)[number];

export type Todo = {
  id: number;
  name: string;
  status: TodoStatus;
  description: string;
};
