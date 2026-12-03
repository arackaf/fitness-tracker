import { createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";

import { useExercisesWithMuscleGroups } from "@/test-utils/useExercisesWithMuscleGroups";

export const Route = createFileRoute("/app/lesson-demo/exercise-hook-demo")({
  component: RouteComponent,
});

function RouteComponent() {
  const result = useExercisesWithMuscleGroups();

  if ("loading" in result) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!("exercises" in result)) {
    return null;
  }

  return (
    <ul className="flex flex-col gap-3 p-4">
      {result.exercises.map(exercise => (
        <li key={exercise.id} className="rounded-md border p-3">
          <div className="font-medium">{exercise.name}</div>
          <div className="text-sm text-muted-foreground">{exercise.muscleGroups.join(", ")}</div>
        </li>
      ))}
    </ul>
  );
}
