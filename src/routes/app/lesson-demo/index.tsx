import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/app/lesson-demo/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="flex flex-col gap-3 p-4">
      <h1 className="text-xl font-semibold">Lesson demos</h1>
      <ul className="flex flex-col gap-2">
        <li>
          <Link to="/app/lesson-demo/exercise-search">Exercise search</Link>
        </li>
        <li>
          <Link to="/app/lesson-demo/exercise-hook-demo">Exercise hook demo</Link>
        </li>
      </ul>
    </div>
  );
}
