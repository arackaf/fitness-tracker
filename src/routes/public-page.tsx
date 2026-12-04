import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/public-page")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-4 bg-background px-4 py-16 text-foreground">
      <h1 className="text-3xl font-semibold">Welcome to Plates and Gains</h1>
      <p className="text-muted-foreground">
        Plates and Gains helps you keep track of your training in one place. Log your workouts, record your body
        measurements, and build workout templates so you can spend less time planning and more time lifting.
      </p>
      <p className="text-muted-foreground">
        Whether you're just getting started or chasing a new personal record, consistent tracking makes it easier to see
        your progress over time and decide what to work on next.
      </p>
    </main>
  );
}
