import type { MuscleGroup } from "@/data/types";
import { useState, type FC } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/layout/Card";
import { EditExercise } from "@/components/exercises/EditExercise";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useMuscleGroupLookup } from "@/lib/musclegroup-lookup";
import {
  deleteExerciseServerFn,
  editExercise,
  exercisesQueryOptions,
  type CreateExerciseServerInput,
} from "@/server-functions/exercises";
import { useHydrated } from "@tanstack/react-router";

type ExerciseListDisplayItem = {
  id: number;
  name: string | null;
  description: string | null;
  isCompound: boolean | null;
  isBodyweight: boolean | null;
  executionType: CreateExerciseServerInput["executionType"] | null;
  muscleGroups: number[] | null;
};

type ExerciseListDisplayProps = {
  exercises: ExerciseListDisplayItem[];
  muscleGroups: MuscleGroup[];
};

export const ExerciseListDisplay: FC<ExerciseListDisplayProps> = props => {
  const { exercises, muscleGroups } = props;

  const muscleGroupLookup = useMuscleGroupLookup(muscleGroups);
  const queryClient = useQueryClient();
  const [editingExercise, setEditingExercise] = useState<ExerciseListDisplayItem | null>(null);
  const hydrated = useHydrated();

  return (
    <>
      <ul className="space-y-3">
        {exercises.map(exercise => (
          <Card as="li" key={exercise.id} hoverStyle="border" className="rounded-xl shadow-sm transition">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-base font-semibold">{exercise.name ?? "Unnamed exercise"}</p>
                <p className="mt-1 text-sm">{exercise.description ?? "No description yet."}</p>
              </div>
              {exercise.isCompound ? (
                <span className="rounded-full px-2.5 py-1 text-xs font-medium bg-emerald-400/20 text-emerald-200">
                  Compound
                </span>
              ) : null}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <p className="flex-1 text-xs uppercase tracking-wide text-sky-200/80">
                {exercise.muscleGroups
                  ?.map(group => muscleGroupLookup.get(group)?.name)
                  .filter(Boolean)
                  .join(" • ")}
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto cursor-pointer text-muted-foreground hover:text-foreground"
                onClick={() => setEditingExercise(exercise)}
                aria-label={`Edit ${exercise.name ?? "exercise"}`}
                disabled={!hydrated}
              >
                <Pencil className="size-4" />
              </Button>
            </div>
          </Card>
        ))}
      </ul>

      <Dialog open={!!editingExercise} onOpenChange={open => !open && setEditingExercise(null)}>
        <DialogContent>
          {editingExercise ? (
            <EditExercise
              key={editingExercise.id}
              title="Edit exercise"
              muscleGroups={muscleGroups}
              initialValues={{
                name: editingExercise.name ?? "",
                description: editingExercise.description,
                executionType: editingExercise.executionType ?? undefined,
                isCompound: editingExercise.isCompound ?? false,
                isBodyweight: editingExercise.isBodyweight ?? false,
                muscleGroups: editingExercise.muscleGroups ?? [],
              }}
              onCancel={() => setEditingExercise(null)}
              canDelete
              onDelete={async () => {
                const response = await deleteExerciseServerFn({ data: { id: editingExercise.id } });
                const payload = (await response.json()) as { error?: boolean; message?: string };
                if (payload.error) {
                  toast.error(payload.message ?? "Unable to delete exercise", { position: "top-center" });
                  return;
                }

                await queryClient.invalidateQueries({ queryKey: exercisesQueryOptions().queryKey });
                toast.success("Exercise deleted", { position: "top-center" });
                setEditingExercise(null);
              }}
              onSubmit={async values => {
                const response = await editExercise({ data: { id: editingExercise.id, ...values } });
                const payload = (await response.json()) as { error?: boolean; message?: string };
                if (payload.error) {
                  toast.error(payload.message ?? "Unable to update exercise", { position: "top-center" });
                  return;
                }

                await queryClient.invalidateQueries({ queryKey: exercisesQueryOptions().queryKey });
                toast.success("Exercise updated", { position: "top-center" });
                setEditingExercise(null);
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
};
