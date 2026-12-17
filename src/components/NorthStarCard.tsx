import { BookOpen, Compass, Mountain } from "lucide-react";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { starVar, WEEKDAYS, type NorthStar } from "@/lib/focus-data";

const EMBLEMS = { 1: Mountain, 2: BookOpen, 3: Compass } as const;

export function NorthStarCard({ star, openTasks }: { star: NorthStar; openTasks: number }) {
  const Icon = EMBLEMS[star.id];
  const max = Math.max(...star.week, 1);

  return (
    <article className="glass ns-card flex flex-col gap-6 p-6" style={{ "--ns": starVar(star.id) } as CSSProperties}>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <div className="ns-emblem">
          <Icon size={26} strokeWidth={2.2} />
        </div>
        <div className="min-w-0">
          <h2 className="t-title truncate">{star.name}</h2>
          <p className="t-small c-muted">
            {star.note} · {openTasks} open {openTasks === 1 ? "task" : "tasks"}
          </p>
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <span className="t-label c-muted">Progress</span>
          <span className="t-heading tnum">{star.progress}%</span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={star.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${star.name} progress`}
        >
          <div className="progress-fill" style={{ width: `${star.progress}%` }} />
        </div>
      </div>

      <div>
        <span className="t-label c-muted">This week</span>
        <div className="well mt-2 flex h-28 items-end gap-2 p-3">
          {star.week.map((v, i) => (
            <div key={i} className="flex h-full flex-1 flex-col justify-end gap-1">
              <div className={cn("mini-bar", v === 0 && "is-dim")} style={{ flex: "none", height: `${(v / max) * 100}%` }} />
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-2 px-3">
          {WEEKDAYS.map((d) => (
            <span key={d} className="t-label c-muted flex-1 text-center">
              {d.charAt(0)}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}
