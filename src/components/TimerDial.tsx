import type { ReactNode } from "react";
import { SESSION_SECONDS } from "@/lib/focus-data";
import { IMAGES } from "@/lib/focus-images";

// The arc sits in the groove at the inner edge of the dial picture's tick ring.
const R = 35.6;
const C = 2 * Math.PI * R;

/** The dial picture with the progress arc and a recessed timer well in its centre. Used by FocusPod and the Focus screen. */
export function TimerDial({ seconds, className, children }: { seconds: number; className: string; children: ReactNode }) {
  const pct = (seconds % SESSION_SECONDS) / SESSION_SECONDS;
  return (
    <div className={className}>
      <img src={IMAGES.dial} alt="" width={900} height={900} className="dial-img" />
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="ring-track" cx="50" cy="50" r={R} strokeWidth="2" />
        <circle
          className="ring-arc"
          cx="50"
          cy="50"
          r={R}
          strokeWidth="2"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - pct)}
        />
      </svg>
      <div className="dial-core">{children}</div>
    </div>
  );
}
