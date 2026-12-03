import { createFileRoute } from "@tanstack/react-router";

import { getMuscleGroups } from "@/data/muscle-groups/get-muscle-groups";
import { requireUserId } from "@/lib/server-auth";

export const Route = createFileRoute("/api/muscle-groups")({
  server: {
    handlers: {
      GET: async ({ context }) => {
        const userId = await requireUserId(context);
        return Response.json(await getMuscleGroups(context.db, userId));
      },
    },
  },
});
