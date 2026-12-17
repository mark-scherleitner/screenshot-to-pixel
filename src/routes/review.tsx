import { createFileRoute, Link } from "@tanstack/react-router";
import { Sunrise } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { DayRing } from "@/components/DayRing";
import { cn } from "@/lib/utils";
import { WEEKDAYS } from "@/lib/focus-data";
import { IMAGES } from "@/lib/focus-images";
import { useFocus } from "@/lib/focus-store";
import { AiCoachNote } from "@/components/ai/AiCoachNote";

type Tab = "week" | "history";

export const Route = createFileRoute("/review")({
  validateSearch: (search: Record<string, unknown>): { tab?: Tab } => {
    const tab = search["tab"];
    return tab === "week" || tab === "history" ? { tab } : {};
  },
  head: () => ({
    meta: [
      { title: "Review — Focus" },
      {
        name: "description",
        content:
          "Close out the day with a score and a rating, then look back over the week and your history.",
      },
      { property: "og:title", content: "Review — Focus" },
      {
        property: "og:description",
        content:
          "Close out the day with a score and a rating, then look back over the week and your history.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Review,
});

const SCORE = 78;
const WEEK_SCORES = [64, 81, 72, 90, 78, 0, 0];
const HISTORY = [
  { day: "Wed 16 Dec", score: 90, rating: 9, done: "5 of 5" },
  { day: "Tue 15 Dec", score: 72, rating: 7, done: "4 of 5" },
  { day: "Mon 14 Dec", score: 81, rating: 8, done: "4 of 5" },
  { day: "Fri 11 Dec", score: 64, rating: 6, done: "3 of 5" },
];
const PLUS = ["Plus 1", "Plus 2", "Plus 3"];
const MINUS = ["Minus 1", "Minus 2"];

function Review() {
  const { tab } = Route.useSearch();
  const current = tab ?? "closeout";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <header className="mb-6 px-1">
        <p className="t-label c-muted">Review</p>
        <h1 className="t-display mt-2">Look back, then let go</h1>
      </header>

      <div className="tabs mb-6" role="tablist" aria-label="Review">
        <Link
          to="/review"
          search={{}}
          role="tab"
          aria-selected={current === "closeout"}
          className={cn("nav-tab", current === "closeout" && "is-active")}
        >
          Closeout
        </Link>
        <Link
          to="/review"
          search={{ tab: "week" }}
          role="tab"
          aria-selected={current === "week"}
          className={cn("nav-tab", current === "week" && "is-active")}
        >
          Week
        </Link>
        <Link
          to="/review"
          search={{ tab: "history" }}
          role="tab"
          aria-selected={current === "history"}
          className={cn("nav-tab", current === "history" && "is-active")}
        >
          History
        </Link>
      </div>

      {current === "closeout" ? <Closeout /> : null}
      {current === "week" ? <Week /> : null}
      {current === "history" ? <History /> : null}
    </div>
  );
}

function Closeout() {
  const { tasks } = useFocus();
  const todayTasks = tasks.filter((t) => t.today);
  const score = todayTasks.length
    ? Math.round((todayTasks.filter((t) => t.done).length / todayTasks.length) * 100)
    : SCORE;
  const [rating, setRating] = useState(7);
  const [picked, setPicked] = useState<string[]>(["Plus 1"]);
  const toggle = (label: string) =>
    setPicked((p) => (p.includes(label) ? p.filter((x) => x !== label) : [...p, label]));

  return (
    <div className="grid gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
      <section className="flex flex-col items-center gap-4 p-6 text-center">
        <span className="t-label c-muted">Day score</span>
        <DayRing value={score} total={100} caption="out of 100" showTotal={false} size={200} />
        <p className="t-small c-muted max-w-[14rem]">
          Based on tasks done, focus time and your first move.
        </p>
      </section>

      <section className="panel flex min-w-0 flex-col gap-6 p-6">
        <div>
          <h2 className="t-heading">How did today feel?</h2>
          <div
            className="mt-3 flex flex-wrap gap-2"
            role="radiogroup"
            aria-label="Day rating from 1 to 10"
          >
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                className={cn("rating-dot tnum", rating === n && "is-active")}
                onClick={() => setRating(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="divider" />

        <div>
          <h2 className="t-heading">What helped</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {PLUS.map((l) => (
              <Chip key={l} tone="plus" active={picked.includes(l)} onClick={() => toggle(l)}>
                + {l}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <h2 className="t-heading">What got in the way</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {MINUS.map((l) => (
              <Chip key={l} tone="minus" active={picked.includes(l)} onClick={() => toggle(l)}>
                − {l}
              </Chip>
            ))}
          </div>
        </div>

        <div className="divider" />

        <AiCoachNote
          score={score}
          rating={rating}
          helped={picked.filter((l) => PLUS.includes(l))}
          hurt={picked.filter((l) => MINUS.includes(l))}
        />

        <div className="mt-auto flex justify-end">
          <Button variant="primary">
            <Sunrise size={15} />
            Prime tomorrow
          </Button>
        </div>
      </section>
    </div>
  );
}

function Week() {
  return (
    <section className="panel p-6">
      <div className="flex items-baseline justify-between">
        <h2 className="t-title">This week</h2>
        <span className="t-small c-muted tnum">Average 77</span>
      </div>
      <div className="well mt-4 flex h-56 items-end gap-3 p-4">
        {WEEK_SCORES.map((v, i) => (
          <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="t-small c-muted tnum">{v > 0 ? v : "–"}</span>
            <div
              className={cn("mini-bar w-full", v === 0 && "is-dim")}
              style={{ flex: "none", height: `${Math.max(v, 4) * 0.8}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-3 px-4">
        {WEEKDAYS.map((d) => (
          <span key={d} className="t-label c-muted flex-1 text-center">
            {d}
          </span>
        ))}
      </div>
    </section>
  );
}

function History() {
  return (
    <section className="flex flex-col">
      {HISTORY.map((h) => (
        <div
          key={h.day}
          className="task-card grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-4"
        >
          <div className="min-w-0">
            <div className="t-heading truncate">{h.day}</div>
            <div className="t-small c-muted">
              {h.done} tasks · rated {h.rating}/10
            </div>
          </div>
          <span className="t-heading tnum">{h.score}</span>
        </div>
      ))}
    </section>
  );
}
