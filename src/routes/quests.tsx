import { createFileRoute } from "@tanstack/react-router";
import { NorthStarCard } from "@/components/NorthStarCard";
import { NORTH_STARS } from "@/lib/focus-data";
import { useFocus } from "@/lib/focus-store";

export const Route = createFileRoute("/quests")({
  head: () => ({
    meta: [
      { title: "North Stars — Focus" },
      { name: "description", content: "Your three long-term goals, with progress and a view of this week's effort." },
      { property: "og:title", content: "North Stars — Focus" },
      { property: "og:description", content: "Your three long-term goals, with progress and a view of this week's effort." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Quests,
});

function Quests() {
  const { tasks } = useFocus();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6 px-1">
        <p className="t-label c-muted">North Stars</p>
        <h1 className="t-display mt-2">Where you're heading</h1>
        <p className="c-muted mt-2">Three long-term goals. Every task points at one of them.</p>
      </header>
      <div className="grid gap-6 md:grid-cols-3">
        {NORTH_STARS.map((s) => (
          <NorthStarCard key={s.id} star={s} openTasks={tasks.filter((t) => t.starId === s.id && !t.done).length} />
        ))}
      </div>
    </div>
  );
}
