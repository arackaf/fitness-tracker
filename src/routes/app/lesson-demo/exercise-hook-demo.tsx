import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, Loader2, RotateCw } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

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

  if ("error" in result) {
    return <ExercisesError />;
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

function ExercisesError() {
  const queryClient = useQueryClient();

  const retry = () => {
    void queryClient.resetQueries({ queryKey: ["exercises"] });
    void queryClient.resetQueries({ queryKey: ["muscle-groups"] });
  };

  return (
    <div className="mx-auto w-full max-w-xl p-4">
      <Alert variant="destructive" className="text-white! *:text-white!">
        <AlertCircle />
        <AlertTitle>Couldn&apos;t load your exercises</AlertTitle>
        <AlertDescription>
          <p>Something went wrong fetching your exercises or muscle groups. Please try again.</p>
          <Button variant="outline" size="sm" className="mt-2" onClick={retry}>
            <RotateCw />
            Try again
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  );
}
