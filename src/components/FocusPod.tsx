import { Link } from "@tanstack/react-router";
import { Check, Maximize2, Pause, Play } from "lucide-react";
import { Button } from "./Button";
import { TimerDial } from "./TimerDial";
import { cn } from "@/lib/utils";
import { formatTime, NORTH_STARS } from "@/lib/focus-data";
import { starImage } from "@/lib/focus-images";
import { useFocus } from "@/lib/focus-store";

export function FocusPod() {
  const { activeTask, seconds, running, toggleRunning, completeActive } = useFocus();
  const star = activeTask ? NORTH_STARS.find((s) => s.id === activeTask.starId) : undefined;

  return (
    <aside className="focus-pod flex flex-col items-center gap-5 p-6 text-center">
      <div className="flex w-full items-center justify-between">
        <span className="t-label c-muted">Focus Pod</span>
        <span className="inline-flex items-center gap-2 t-label c-muted">
          <span className={cn("status-dot", running && "is-live")} />
          {running ? "Running" : "Paused"}
        </span>
      </div>

      <div className="min-w-0 max-w-full">
        <h2 className="t-title truncate">{activeTask ? activeTask.title : "Nothing active"}</h2>
        {activeTask && star ? (
          <p className="mt-1 inline-flex items-center gap-2 t-small c-muted">
            <img src={starImage(star.id)} alt="" width={20} height={20} className="ns-icon" />
            {star.name}
          </p>
        ) : (
          <p className="mt-1 t-small c-muted">Press play on a task to begin.</p>
        )}
      </div>

      <TimerDial seconds={seconds} className="dial">
        <div>
          <div className="timer" role="timer" aria-label="Stopwatch">
            {formatTime(seconds)}
          </div>
          <div className="t-label c-muted mt-2">Elapsed</div>
        </div>
      </TimerDial>

      <div className="flex items-center gap-4">
        <Button
          variant="signal"
          shape="round"
          aria-label={running ? "Pause" : "Start"}
          disabled={!activeTask}
          onClick={toggleRunning}
        >
          {running ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
        </Button>
        <Button variant="secondary" disabled={!activeTask} onClick={completeActive}>
          <Check size={15} strokeWidth={2.5} />
          Done
        </Button>
      </div>

      <div className="divider w-full" />

      <Link to="/focus" className="btn btn-ghost">
        <Maximize2 size={14} />
        Enter full focus mode
      </Link>
    </aside>
  );
}
