import { createFileRoute } from "@tanstack/react-router";
import { TaskCard } from "@/components/TaskCard";
import { NORTH_STARS } from "@/lib/focus-data";
import { starImage } from "@/lib/focus-images";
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
      <div className="grid gap-8 lg:grid-cols-3">
        {NORTH_STARS.map((star) => {
          const group = tasks.filter((t) => t.starId === star.id);
          return (
            <section key={star.id} className="flex min-w-0 flex-col">
              <div className="flex items-center justify-between gap-3 px-1 pb-3">
                <h2 className="t-title inline-flex min-w-0 items-center gap-3">
                  <img src={starImage(star.id)} alt="" width={36} height={36} className="object-img w-9 shrink-0" />
                  <span className="truncate">{star.name}</span>
                </h2>
                <span className="t-label c-muted shrink-0">
                  <span className="tnum">{group.filter((t) => !t.done).length}</span> open
                </span>
              </div>
              <div className="divider" />
              <div className="flex flex-col">
                {group.map((t) => (t.today ? <TaskCard key={t.id} task={t} badge="Today" /> : <TaskCard key={t.id} task={t} />))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
