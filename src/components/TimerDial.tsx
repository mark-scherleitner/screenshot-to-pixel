import type { ReactNode } from "react";
import { SESSION_SECONDS } from "@/lib/focus-data";

const R = 46;
const C = 2 * Math.PI * R;
const TICKS = Array.from({ length: 60 }, (_, i) => i);

/** Recessed dial with tick marks and a glowing progress arc. Used by FocusPod and the Focus screen. */
export function TimerDial({ seconds, className, children }: { seconds: number; className: string; children: ReactNode }) {
  const pct = (seconds % SESSION_SECONDS) / SESSION_SECONDS;
  return (
    <div className={className}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {TICKS.map((i) => {
          const major = i % 5 === 0;
          return (
            <line
              key={i}
              className={major ? "dial-tick is-major" : "dial-tick"}
              x1="50"
              y1={major ? 0.6 : 1.2}
              x2="50"
              y2="2.6"
              transform={`rotate(${i * 6} 50 50)`}
            />
          );
        })}
        <circle className="ring-track" cx="50" cy="50" r={R} strokeWidth="2.4" />
        <circle
          className="ring-arc"
          cx="50"
          cy="50"
          r={R}
          strokeWidth="2.4"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - pct)}
        />
      </svg>
      <div className="dial-core">{children}</div>
    </div>
  );
}
