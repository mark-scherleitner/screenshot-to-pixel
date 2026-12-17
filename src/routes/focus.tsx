import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { TimerDial } from "@/components/TimerDial";
import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/focus-data";
import { IMAGES } from "@/lib/focus-images";
import { useFocus } from "@/lib/focus-store";

export const Route = createFileRoute("/focus")({
  head: () => ({
    meta: [
      { title: "Focus mode — Focus" },
      {
        name: "description",
        content: "A calm, full-screen focus mode with one task, one timer and nothing else.",
      },
      { property: "og:title", content: "Focus mode — Focus" },
      {
        property: "og:description",
        content: "A calm, full-screen focus mode with one task, one timer and nothing else.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FocusScreen,
});

const IDLE_MS = 3000;

function FocusScreen() {
  const {
    activeTask,
    nextTask,
    seconds,
    running,
    chromeHidden,
    toggleRunning,
    completeActive,
    toggleStep,
    setChromeHidden,
  } = useFocus();
  const navigate = useNavigate();
  const [sound, setSound] = useState(false);
  const idle = useRef<number | undefined>(undefined);

  // Esc returns to Today, Space starts or pauses, D marks the task done.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable))
        return;
      if (e.key === "Escape") void navigate({ to: "/" });
      else if (e.key === " " && activeTask) {
        e.preventDefault();
        toggleRunning();
      } else if ((e.key === "d" || e.key === "D") && activeTask && !e.ctrlKey && !e.metaKey) {
        completeActive();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, activeTask, toggleRunning, completeActive]);

  // Ambient sound: soft brown noise made in the browser, no audio file needed.
  useEffect(() => {
    if (!sound) return;
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = last * 3.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 1.2);
    src.connect(gain).connect(ctx.destination);
    src.start();
    return () => {
      src.stop();
      void ctx.close();
    };
  }, [sound]);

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
    <div className="on-dark relative flex min-h-[calc(100dvh-5rem)] flex-col items-center justify-center gap-5 px-4 py-4 text-center">
      <div className="min-w-0 max-w-full">
        <p className="t-label c-muted">Single-task focus</p>
        <h1 className="t-display mt-2 truncate">
          {activeTask ? activeTask.title : "Pick a task to start"}
        </h1>
      </div>

      {activeTask ? (
        <TimerDial seconds={seconds} className="focus-ring">
          <div>
            <div className="timer" role="timer" aria-label="Stopwatch">
              {formatTime(seconds)}
            </div>
            <div className="mt-3 inline-flex items-center gap-2 t-label c-muted">
              <span className={cn("status-dot", running && "is-live")} />
              {running ? "In flow" : "Paused"}
            </div>
          </div>
        </TimerDial>
      ) : (
        <img src={IMAGES.emptyFocus} alt="" width={640} height={640} className="empty-state" />
      )}

      {activeTask && activeTask.checklist.length > 0 ? (
        <div className="flex max-w-xl flex-wrap justify-center gap-3">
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
                <Check size={13} strokeWidth={3} />
              </span>
              {s.label}
            </button>
          ))}
        </div>
      ) : null}

      {activeTask ? (
        <div className="flex items-center gap-5">
          <Button
            variant="signal"
            shape="round-lg"
            aria-label={running ? "Pause" : "Start"}
            onClick={toggleRunning}
          >
            {running ? (
              <Pause size={28} fill="currentColor" />
            ) : (
              <Play size={28} fill="currentColor" />
            )}
          </Button>
          <Button variant="secondary" shape="round" aria-label="Done" onClick={completeActive}>
            <Check size={22} strokeWidth={2.5} />
          </Button>
        </div>
      ) : null}

      <div
        className={cn(
          "fade-chrome flex flex-wrap items-center justify-center gap-x-6 gap-y-3",
          chromeHidden && "is-hidden",
        )}
      >
        <p className="t-small c-muted">
          Up next:{" "}
          <span style={{ color: "var(--text)", fontWeight: "var(--weight-medium)" }}>
            {nextTask ? nextTask.title : "nothing, enjoy the quiet"}
          </span>
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={14} />
            Back to Today
            <span className="kbd">Esc</span>
          </Link>
          {activeTask ? (
            <span className="t-small c-muted">
              <span className="kbd">Space</span> start/pause · <span className="kbd">D</span> done
            </span>
          ) : null}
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
