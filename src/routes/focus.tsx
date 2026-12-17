import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { TimerDial } from "@/components/TimerDial";
import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/focus-data";
import { useFocus } from "@/lib/focus-store";

export const Route = createFileRoute("/focus")({
  head: () => ({
    meta: [
      { title: "Focus mode — Focus" },
      { name: "description", content: "A calm, full-screen focus mode with one task, one timer and nothing else." },
      { property: "og:title", content: "Focus mode — Focus" },
      { property: "og:description", content: "A calm, full-screen focus mode with one task, one timer and nothing else." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FocusScreen,
});

const IDLE_MS = 3000;

function FocusScreen() {
  const { activeTask, nextTask, seconds, running, chromeHidden, toggleRunning, completeActive, toggleStep, setChromeHidden } =
    useFocus();
  const navigate = useNavigate();
  const [sound, setSound] = useState(false);
  const idle = useRef<number | undefined>(undefined);

  // Esc returns to Today.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") void navigate({ to: "/" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate]);

  // While the timer runs, the top bar and hints fade out after a pause and return on mouse move.
  useEffect(() => {
    const wake = () => {
      setChromeHidden(false);
      window.clearTimeout(idle.current);
      if (running) idle.current = window.setTimeout(() => setChromeHidden(true), IDLE_MS);
    };
    wake();
    window.addEventListener("mousemove", wake);
    window.addEventListener("touchstart", wake);
    return () => {
      window.removeEventListener("mousemove", wake);
      window.removeEventListener("touchstart", wake);
      window.clearTimeout(idle.current);
      setChromeHidden(false);
    };
  }, [running, setChromeHidden]);

  return (
    <div className="relative flex min-h-[calc(100dvh-5rem)] flex-col items-center justify-center gap-6 px-4 py-6 text-center">
      <div className="focus-ambient" aria-hidden="true" />

      <div className="relative min-w-0 max-w-full">
        <p className="t-label c-muted">Now focusing on</p>
        <h1 className="t-display mt-2 truncate">{activeTask ? activeTask.title : "All done for today"}</h1>
      </div>

      <TimerDial seconds={seconds} className="focus-ring">
        <div>
          <div className="timer-huge tnum" role="timer" aria-label="Stopwatch">
            {formatTime(seconds)}
          </div>
          <div className="t-label c-muted mt-3">{running ? "In flow" : "Paused"}</div>
        </div>
      </TimerDial>

      {activeTask && activeTask.checklist.length > 0 ? (
        <div className="relative flex max-w-xl flex-wrap justify-center gap-3">
          {activeTask.checklist.map((s) => (
            <button
              key={s.id}
              type="button"
              role="checkbox"
              aria-checked={s.done}
              className={cn("pill-check", s.done && "is-checked")}
              onClick={() => toggleStep(activeTask.id, s.id)}
            >
              <span className={cn("checkbox", s.done && "is-checked")} aria-hidden="true">
                <Check size={14} strokeWidth={3.2} />
              </span>
              {s.label}
            </button>
          ))}
        </div>
      ) : null}

      <div className="relative flex items-center gap-6">
        <Button
          variant="primary"
          shape="round-lg"
          shimmer
          aria-label={running ? "Pause" : "Start"}
          disabled={!activeTask}
          onClick={toggleRunning}
        >
          {running ? <Pause size={30} fill="currentColor" /> : <Play size={30} fill="currentColor" />}
        </Button>
        <Button variant="secondary" shape="round-lg" aria-label="Done" disabled={!activeTask} onClick={completeActive}>
          <Check size={30} strokeWidth={3} />
        </Button>
      </div>

      <div className={cn("fade-chrome relative flex flex-col items-center gap-4", chromeHidden && "is-hidden")}>
        <p className="t-small c-muted">
          Up next: <span style={{ color: "var(--text)", fontWeight: "var(--weight-medium)" }}>{nextTask ? nextTask.title : "nothing, enjoy the quiet"}</span>
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={14} />
            Back to Today
            <span className="kbd">Esc</span>
          </Link>
          <label className="chip">
            {sound ? <Volume2 size={14} /> : <VolumeX size={14} />}
            Ambient sound
            <button
              type="button"
              role="switch"
              aria-checked={sound}
              aria-label="Ambient sound"
              className={cn("toggle", sound && "is-on")}
              onClick={() => setSound((v) => !v)}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
