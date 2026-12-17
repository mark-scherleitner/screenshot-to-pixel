import { Check, ListChecks, Play } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils";
import { NORTH_STARS, starVar, type Task } from "@/lib/focus-data";
import { useFocus } from "@/lib/focus-store";
import type { CSSProperties } from "react";

export function TaskCard({ task, badge }: { task: Task; badge?: string }) {
  const { toggleTask, startTask, activeId } = useFocus();
  const star = NORTH_STARS.find((s) => s.id === task.starId);
  const doneSteps = task.checklist.filter((s) => s.done).length;
  const isActive = activeId === task.id && !task.done;

  return (
    <div
      className={cn(
        "task-card grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3",
        task.done && "is-done",
        isActive && "is-active",
      )}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={task.done}
        aria-label={`Mark ${task.title} done`}
        className={cn("checkbox", task.done && "is-checked")}
        onClick={() => toggleTask(task.id)}
      >
        <Check size={15} strokeWidth={3.2} />
      </button>

      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="task-title t-heading truncate">{task.title}</span>
          {badge ? <span className="t-label c-accent shrink-0">{badge}</span> : null}
        </div>
        <div className="mt-1 flex items-center gap-2 t-small c-muted">
          <span className="ns-dot" style={{ "--ns": starVar(task.starId) } as CSSProperties} />
          <span className="truncate">{star?.name}</span>
          {task.checklist.length > 0 ? (
            <span className="ml-1 inline-flex shrink-0 items-center gap-1 tnum">
              <ListChecks size={13} />
              {doneSteps}/{task.checklist.length}
            </span>
          ) : null}
        </div>
      </div>

      <Button
        shape="round-sm"
        variant={isActive ? "primary" : "secondary"}
        aria-label={`Start ${task.title}`}
        disabled={task.done}
        onClick={() => startTask(task.id)}
      >
        <Play size={14} fill="currentColor" />
      </Button>
    </div>
  );
}
