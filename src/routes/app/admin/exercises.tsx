import { useState } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useHydrated } from "@tanstack/react-router";

import { toast } from "sonner";

import { EditExercise } from "@/components/exercises/EditExercise";
import { SuspensePageLayout } from "@/components/layout/SuspensePageLayout";
import { ExerciseListDisplay } from "@/components/exercises/ExerciseListDisplay";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import type { MuscleGroup } from "@/data/types";
import { createExerciseServerFn, exercisesQueryOptions } from "@/server-functions/exercises";
import { muscleGroupsQueryOptions } from "@/server-functions/muscle-groups";
import { fullExercisesQueryOptions } from "@/server-functions/full-exercises";

export const Route = createFileRoute("/app/admin/exercises")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(exercisesQueryOptions());
    context.queryClient.ensureQueryData(muscleGroupsQueryOptions());
  },
  component: RouteComponent,
});

function RouteComponent() {
  useSuspenseQuery(exercisesQueryOptions());
  const { data: muscleGroups } = useSuspenseQuery(muscleGroupsQueryOptions());

  return (
    <SuspensePageLayout title="Exercises" headerChildren={<CreateExerciseDialog muscleGroups={muscleGroups} />}>
      <RouteContent />
    </SuspensePageLayout>
  );
}

function RouteContent() {
  const { data: exercises } = useSuspenseQuery(exercisesQueryOptions());
  const { data: muscleGroups } = useSuspenseQuery(muscleGroupsQueryOptions());

  return <ExerciseListDisplay exercises={exercises} muscleGroups={muscleGroups} />;
}

type CreateExerciseDialogProps = {
  muscleGroups: MuscleGroup[];
};

const CreateExerciseDialog = ({ muscleGroups }: CreateExerciseDialogProps) => {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const hydrated = useHydrated();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button disabled={!hydrated} variant="secondary" className="cursor-pointer">
          Create Exercise
        </Button>
      </DialogTrigger>

      <DialogContent>
        <EditExercise
          title="Create exercise"
          muscleGroups={muscleGroups}
          onCancel={() => setOpen(false)}
          onSubmit={async values => {
            const response = await createExerciseServerFn({ data: values });

            if (response.status === 403) {
              toast.error("ERROR");
              return;
            }

            const payload = (await response.json()) as { error?: boolean; message?: string };
            if (payload.error) {
              toast.error(payload.message ?? "Unable to create exercise", { position: "top-center" });
              return;
            }

            await queryClient.invalidateQueries({ queryKey: exercisesQueryOptions().queryKey });
            toast.success("Exercise created", { position: "top-center" });
            setOpen(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
};
