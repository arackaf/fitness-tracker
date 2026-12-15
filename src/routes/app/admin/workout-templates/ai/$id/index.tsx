import { createFileRoute } from "@tanstack/react-router";
import { fetchServerSentEvents, useChat } from "@tanstack/ai-react";

import { SuspensePageLayout } from "@/components/layout/SuspensePageLayout";
import { exercisesQueryOptions } from "@/server-functions/exercises";

import { useSuspenseQuery } from "@tanstack/react-query";
import { muscleGroupsQueryOptions } from "@/server-functions/muscle-groups";
import { promptOutputSchema } from "@/interop-types/workout-template-state";
import { useExerciseLookup } from "@/lib/exercise-lookup";
import { RenderResponses } from "@/components/create-workout-templates-with-ai/handle-responses";

export const Route = createFileRoute("/app/admin/workout-templates/ai/$id/")({
  component: RouteComponent,
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(exercisesQueryOptions());
    context.queryClient.ensureQueryData(muscleGroupsQueryOptions());
  },
});

function RouteComponent() {
  return (
    <SuspensePageLayout title="AI Session">
      <RouteContent />
    </SuspensePageLayout>
  );
}

function RouteContent() {
  const { id } = Route.useParams();

  const { data: exercises } = useSuspenseQuery(exercisesQueryOptions());

  const exerciseNameById = useExerciseLookup(exercises);

  const { messages, sendMessage, isLoading } = useChat({
    connection: fetchServerSentEvents("/api/ai/create-workout-templates"),
    outputSchema: promptOutputSchema,
    persistence: true,
    threadId: id,
  });

  console.log({ messages });

  return <RenderResponses messages={messages} isLoading={isLoading} exerciseNameById={exerciseNameById} />;
}
