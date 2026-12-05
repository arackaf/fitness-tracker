import { useState, type FC } from "react";
import { useForm } from "@tanstack/react-form";
import { X } from "lucide-react";

import { MuscleGroupSelector } from "@/components/MuscleGroupSelector";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { MuscleGroup } from "@/data/types";
import type { CreateExerciseServerInput } from "@/server-functions/exercises";

export type ExerciseFormValues = {
  name: string;
  description: string | null;
  executionType: CreateExerciseServerInput["executionType"];
  isCompound: boolean;
  isBodyweight: boolean;
  muscleGroups: number[];
};

type CreateExerciseProps = {
  title: string;
  muscleGroups: MuscleGroup[];
  initialValues?: Partial<ExerciseFormValues>;
  onSubmit: (values: ExerciseFormValues) => Promise<void>;
  onCancel: () => void;
  canDelete?: boolean;
  onDelete?: () => void | Promise<void>;
};

export const CreateExercise: FC<CreateExerciseProps> = ({
  title,
  muscleGroups,
  initialValues,
  onSubmit,
  onCancel,
  canDelete = false,
  onDelete,
}) => {
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete?.();
    } finally {
      setIsDeleting(false);
      setConfirmDeleteOpen(false);
    }
  };

  const form = useForm({
    defaultValues: {
      name: initialValues?.name ?? "",
      description: initialValues?.description ?? "",
      executionType: initialValues?.executionType ?? ("repetition" as CreateExerciseServerInput["executionType"]),
      isCompound: initialValues?.isCompound ?? false,
      isBodyweight: initialValues?.isBodyweight ?? false,
      selectedMuscleGroupIds: initialValues?.muscleGroups ?? ([] as number[]),
    },
    onSubmit: async ({ value }) => {
      await onSubmit({
        name: value.name.trim(),
        description: value.description.trim() || null,
        muscleGroups: value.selectedMuscleGroupIds,
        isCompound: value.isCompound,
        isBodyweight: value.isBodyweight,
        executionType: value.executionType,
      });
    },
  });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();
    await form.handleSubmit();
  };

  return (
    <>
      <div className="space-y-1">
        <h2 className="text-lg font-semibold leading-none">{title}</h2>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <form.Field
          name="name"
          validators={{
            onSubmit: ({ value }) => {
              if (!value.trim()) {
                return "Exercise name is required";
              }
            },
          }}
          children={field => (
            <div className="flex flex-col gap-2">
              <Input
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={event => field.handleChange(event.target.value)}
                placeholder="Exercise name"
                maxLength={150}
              />
              {!field.state.meta.isValid ? (
                <span className="text-sm text-red-500">{field.state.meta.errors.join(", ")}</span>
              ) : null}
            </div>
          )}
        />

        <form.Field
          name="description"
          children={field => (
            <Textarea
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={event => field.handleChange(event.target.value)}
              placeholder="Description (optional)"
              maxLength={1000}
            />
          )}
        />

        <form.Field
          name="executionType"
          children={field => (
            <Select
              value={field.state.value}
              onValueChange={value => field.handleChange(value as CreateExerciseServerInput["executionType"])}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Execution type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="repetition">Repetition</SelectItem>
                <SelectItem value="distance">Distance</SelectItem>
                <SelectItem value="time">Time</SelectItem>
              </SelectContent>
            </Select>
          )}
        />

        <div className="flex gap-6">
          <form.Field
            name="isCompound"
            children={field => (
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={field.state.value} onCheckedChange={checked => field.handleChange(!!checked)} />
                Compound exercise
              </label>
            )}
          />

          <form.Field
            name="isBodyweight"
            children={field => (
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={field.state.value} onCheckedChange={checked => field.handleChange(!!checked)} />
                Bodyweight exercise
              </label>
            )}
          />
        </div>

        <form.Field
          name="selectedMuscleGroupIds"
          children={field => {
            const availableMuscleGroups = muscleGroups.filter(group => !field.state.value.includes(group.id));
            const selectedMuscleGroups = muscleGroups.filter(group => field.state.value.includes(group.id));

            return (
              <div className="flex flex-col gap-2">
                <MuscleGroupSelector
                  muscleGroups={availableMuscleGroups}
                  onSelected={muscleGroup => {
                    field.handleChange(current =>
                      current.includes(muscleGroup.id) ? current : [...current, muscleGroup.id],
                    );
                  }}
                />

                <div className="flex flex-wrap gap-2">
                  {selectedMuscleGroups.map(group => (
                    <Badge key={group.id} variant="secondary">
                      <span>{group.name}</span>
                      <button
                        type="button"
                        className="cursor-pointer rounded-sm text-muted-foreground hover:text-foreground"
                        onClick={() => field.handleChange(current => current.filter(id => id !== group.id))}
                        aria-label={`Remove ${group.name}`}
                      >
                        <X className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                {!field.state.meta.isValid ? (
                  <span className="text-sm text-red-500">{field.state.meta.errors.join(", ")}</span>
                ) : null}
              </div>
            );
          }}
        />

        <form.Subscribe selector={state => state.isSubmitting}>
          {isSubmitting => (
            <div className="flex gap-2">
              <Button className="cursor-pointer" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save"}
              </Button>
              <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
                Cancel
              </Button>
              {canDelete ? (
                <Button
                  type="button"
                  variant="destructive"
                  className="ml-auto cursor-pointer"
                  onClick={() => setConfirmDeleteOpen(true)}
                  disabled={isSubmitting}
                >
                  Delete
                </Button>
              ) : null}

              <AlertDialog open={confirmDeleteOpen} onOpenChange={open => !isDeleting && setConfirmDeleteOpen(open)}>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete exercise?</AlertDialogTitle>
                    <AlertDialogDescription>Permanently delete {initialValues?.name}</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="cursor-pointer" disabled={isDeleting}>
                      Cancel
                    </AlertDialogCancel>
                    <Button
                      type="button"
                      variant="destructive"
                      className="cursor-pointer"
                      onClick={handleConfirmDelete}
                      disabled={isDeleting}
                    >
                      {isDeleting ? "Deleting..." : "Delete Exercise"}
                    </Button>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </form.Subscribe>
      </form>
    </>
  );
};
