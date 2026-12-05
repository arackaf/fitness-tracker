import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/pricing")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-4 bg-background px-4 py-16 text-foreground">
      <h1 className="text-3xl font-semibold">Pricing</h1>
      <p className="text-xl">
        Plates and Gains is just <span className="font-semibold">$1 per month</span>.
      </p>
      <p className="text-muted-foreground">
        That's less than a single post-workout protein bar, and you get everything: unlimited workout logging, body
        measurement tracking, and workout templates to keep your training on schedule.
      </p>
      <p className="text-muted-foreground">
        No tiers, no upsells, and no features locked behind a premium plan. One small price covers the whole app, so you
        can focus on your progress instead of your subscription.
      </p>
    </main>
  );
}
