import { createFileRoute } from "@tanstack/react-router";

import { getExercises } from "@/data/exercises/get-exercises";
import { requireUserId } from "@/lib/server-auth";

export const Route = createFileRoute("/api/exercises")({
  server: {
    handlers: {
      GET: async ({ context }) => {
        const userId = await requireUserId(context);
        return Response.json(await getExercises(context.db, userId));
      },
    },
  },
});
