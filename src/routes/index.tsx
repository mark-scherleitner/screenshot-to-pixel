import { createFileRoute } from "@tanstack/react-router";
import { Play, Sparkles } from "lucide-react";
import type { CSSProperties } from "react";
import { Button } from "@/components/Button";
import { DayRing } from "@/components/DayRing";
import { FocusPod } from "@/components/FocusPod";
import { TaskCard } from "@/components/TaskCard";
import { NORTH_STARS, starVar } from "@/lib/focus-data";
import { useFocus } from "@/lib/focus-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Today — Focus" },
      { name: "description", content: "Your day at a glance: the first move, today's five tasks and the Focus Pod stopwatch." },
      { property: "og:title", content: "Today — Focus" },
      { property: "og:description", content: "Your day at a glance: the first move, today's five tasks and the Focus Pod stopwatch." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Today,
});

function Today() {
  const { tasks, startTask } = useFocus();
  const today = tasks.filter((t) => t.today).slice(0, 5);
  const done = today.filter((t) => t.done).length;
  const firstMove = today.find((t) => !t.done);
  const firstStar = firstMove ? NORTH_STARS.find((s) => s.id === firstMove.starId) : undefined;
  const firstSteps = firstMove ? firstMove.checklist.filter((s) => s.done).length : 0;

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex min-w-0 flex-col gap-6">
        <section className="glass flex flex-col items-center gap-6 p-6 sm:flex-row">
          <DayRing value={done} total={today.length} caption="done" />
          <div className="min-w-0 text-center sm:text-left">
            <p className="t-label c-muted">Today</p>
            <h1 className="t-display mt-2">
              {done === today.length ? "Day complete." : `${today.length - done} to go.`}
            </h1>
            <p className="c-muted mt-2">
              {done} of {today.length} tasks done. Keep it light, one move at a time.
            </p>
          </div>
        </section>

        {firstMove ? (
          <section className="hero-card p-7 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <span className="hero-badge t-label">
                <Sparkles size={13} />
                #1 First Move
              </span>
              {firstMove.checklist.length > 0 ? (
                <span className="hero-muted t-small tnum">
                  {firstSteps}/{firstMove.checklist.length} steps
                </span>
              ) : null}
            </div>
            <h2 className="t-display mt-5">{firstMove.title}</h2>
            <p className="hero-muted mt-2 inline-flex items-center gap-2">
              <span className="ns-dot" style={{ "--ns": starVar(firstMove.starId) } as CSSProperties} />
              {firstStar?.name} · Start here before anything else.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button variant="primary" shimmer onClick={() => startTask(firstMove.id)}>
                <Play size={14} fill="currentColor" />
                Start first move
              </Button>
              {firstMove.checklist.map((s) => (
                <span key={s.id} className="btn-on-dark btn t-small" style={{ cursor: "default", opacity: s.done ? 0.6 : 1 }}>
                  {s.done ? "✓ " : ""}
                  {s.label}
                </span>
              ))}
            </div>
          </section>
        ) : null}

        <section>
          <div className="mb-3 flex items-baseline justify-between px-1">
            <h2 className="t-title">Today's tasks</h2>
            <span className="t-small c-muted tnum">{today.length} / 5 max</span>
          </div>
          <div className="flex flex-col gap-3">
            {today.map((t) =>
              t.id === firstMove?.id ? <TaskCard key={t.id} task={t} badge="#1" /> : <TaskCard key={t.id} task={t} />,
            )}
          </div>
        </section>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <FocusPod />
      </div>
    </div>
  );
}
