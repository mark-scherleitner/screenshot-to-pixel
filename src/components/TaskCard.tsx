import { Check, ListChecks, Play, Sparkles } from "lucide-react";
import { openBreakdown } from "./ai/ai-ui";
import { Button } from "./Button";
import { cn } from "@/lib/utils";
import { NORTH_STARS, type Task } from "@/lib/focus-data";
import { starImage } from "@/lib/focus-images";
import { useFocus } from "@/lib/focus-store";

export function TaskCard({ task, badge }: { task: Task; badge?: string }) {
  const { toggleTask, startTask, activeId } = useFocus();
  const star = NORTH_STARS.find((s) => s.id === task.starId);
  const doneSteps = task.checklist.filter((s) => s.done).length;
  const isActive = activeId === task.id && !task.done;

  return (
    <div
      className={cn(
        "task-card grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2 px-3 py-3",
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
        <Check size={14} strokeWidth={3} />
      </button>

      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <img
            src={starImage(task.starId)}
            alt=""
            width={20}
            height={20}
            loading="lazy"
            className="ns-icon"
          />
          <span className="task-title t-heading truncate">{task.title}</span>
          {badge === "#1" ? (
            <span className="signal-marker t-label tnum shrink-0">#1</span>
          ) : badge ? (
            <span className="t-label c-muted shrink-0">{badge}</span>
          ) : null}
        </div>
        <div className="mt-1 flex items-center gap-2 t-small c-muted">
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
        variant="ghost"
        aria-label={`Break ${task.title} down with AI`}
        title="Break it down with AI"
        disabled={task.done}
        onClick={() => openBreakdown(task.id)}
      >
        <Sparkles size={14} />
      </Button>

      <Button
        shape="round-sm"
        variant={isActive ? "primary" : "secondary"}
        aria-label={`Start ${task.title}`}
        disabled={task.done}
        onClick={() => startTask(task.id)}
      >
        <Play size={13} fill="currentColor" />
      </Button>
    </div>
  );
}
