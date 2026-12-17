import { createFileRoute } from "@tanstack/react-router";
import { Check, Play } from "lucide-react";
import { Button } from "@/components/Button";
import { DayRing } from "@/components/DayRing";
import { FocusPod } from "@/components/FocusPod";
import { TaskCard } from "@/components/TaskCard";
import { NORTH_STARS, TODAY_LABEL } from "@/lib/focus-data";
import { IMAGES, starImage } from "@/lib/focus-images";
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
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex min-w-0 flex-col gap-8">
        <section className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-5 px-1">
          <div className="min-w-0">
            <p className="t-label c-muted">Today</p>
            <h1 className="t-display mt-2">{TODAY_LABEL}</h1>
            <p className="c-muted mt-3">
              {done === today.length ? "Day complete." : `${today.length - done} to go.`}{" "}
              <span className="tnum">
                {done}/{today.length}
              </span>{" "}
              tasks done.
            </p>
          </div>
          <DayRing value={done} total={today.length} caption="done" size={144} />
        </section>

        {firstMove ? (
          <section className="hero-card p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-3 t-label">
                <span className="signal-marker tnum">#1</span>
                First Move
              </span>
              {firstMove.checklist.length > 0 ? (
                <span className="c-muted t-small tnum">
                  {firstSteps}/{firstMove.checklist.length} steps
                </span>
              ) : null}
            </div>
            <h2 className="t-display mt-5">{firstMove.title}</h2>
            <p className="c-muted mt-3 inline-flex items-center gap-2">
              <img src={starImage(firstMove.starId)} alt="" width={20} height={20} className="ns-icon" />
              {firstStar?.name} · Start here before anything else.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button variant="signal" onClick={() => startTask(firstMove.id)}>
                <Play size={13} fill="currentColor" />
                Start first move
              </Button>
              {firstMove.checklist.map((s) => (
                <span key={s.id} className={s.done ? "chip c-muted" : "chip"}>
                  {s.done ? <Check size={13} strokeWidth={2.5} /> : null}
                  {s.label}
                </span>
              ))}
            </div>
          </section>
        ) : (
          <section className="glass grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5 p-5">
            <img src={IMAGES.dayWon} alt="" width={112} height={112} className="object-img w-28" />
            <div className="min-w-0">
              <p className="t-label c-muted">All tasks done</p>
              <h2 className="t-display mt-1">Day won</h2>
              <p className="c-muted mt-2">Everything for today is done. Close it out in Review.</p>
            </div>
          </section>
        )}

        <section>
          <div className="flex items-baseline justify-between px-1 pb-3">
            <h2 className="t-label c-muted">Today's tasks</h2>
            <span className="t-small c-muted tnum">{today.length} / 5 max</span>
          </div>
          <div className="divider" />
          <div className="flex flex-col">
            {today.map((t) =>
              t.id === firstMove?.id ? <TaskCard key={t.id} task={t} badge="#1" /> : <TaskCard key={t.id} task={t} />,
            )}
          </div>
        </section>
      </div>

      <div className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
        <FocusPod />
        <section className="panel grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 p-5">
          <img src={IMAGES.aiOrb} alt="" width={64} height={64} loading="lazy" className="object-img w-16" />
          <div className="min-w-0">
            <h2 className="t-title">Plan my day</h2>
            <p className="t-small c-muted mt-1">Line up today's tasks around your North Stars.</p>
          </div>
          <Button variant="secondary" className="col-span-2">
            Plan my day
          </Button>
        </section>
      </div>
    </div>
  );
}
