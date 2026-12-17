import { createFileRoute } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { Chip } from "@/components/Chip";
import { TaskCard } from "@/components/TaskCard";
import { NORTH_STARS, starVar } from "@/lib/focus-data";
import { useFocus } from "@/lib/focus-store";

export const Route = createFileRoute("/plan")({
  head: () => ({
    meta: [
      { title: "Plan — Focus" },
      { name: "description", content: "Your backlog of tasks, grouped by the North Star each one moves forward." },
      { property: "og:title", content: "Plan — Focus" },
      { property: "og:description", content: "Your backlog of tasks, grouped by the North Star each one moves forward." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Plan,
});

function Plan() {
  const { tasks } = useFocus();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6 px-1">
        <p className="t-label c-muted">Plan</p>
        <h1 className="t-display mt-2">Backlog</h1>
        <p className="c-muted mt-2">Everything waiting, grouped by North Star.</p>
      </header>
      <div className="grid gap-6 lg:grid-cols-3">
        {NORTH_STARS.map((star) => {
          const group = tasks.filter((t) => t.starId === star.id);
          return (
            <section key={star.id} className="glass flex flex-col gap-4 p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="t-title inline-flex min-w-0 items-center gap-2">
                  <span className="ns-dot" style={{ "--ns": starVar(star.id) } as CSSProperties} />
                  <span className="truncate">{star.name}</span>
                </h2>
                <Chip>{group.filter((t) => !t.done).length} open</Chip>
              </div>
              <div className="flex flex-col gap-3">
                {group.map((t) => (t.today ? <TaskCard key={t.id} task={t} badge="Today" /> : <TaskCard key={t.id} task={t} />))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
