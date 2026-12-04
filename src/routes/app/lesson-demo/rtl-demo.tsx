import { createFileRoute } from "@tanstack/react-router";

import { TodoBoard } from "@/components/rtl-demo/TodoBoard";

export const Route = createFileRoute("/app/lesson-demo/rtl-demo")({
  component: TodoBoard,
});
