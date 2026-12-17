type DayRingProps = {
  value: number;
  total: number;
  caption: string;
  size?: number;
  showTotal?: boolean;
};

const R = 44;
const C = 2 * Math.PI * R;

export function DayRing({ value, total, caption, size = 168, showTotal = true }: DayRingProps) {
  const pct = total > 0 ? Math.min(1, value / total) : 0;
  return (
    <div
      className="day-ring"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${value} of ${total} ${caption}`}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="ring-track" cx="50" cy="50" r={R} strokeWidth="7" />
        <circle
          className="ring-arc"
          cx="50"
          cy="50"
          r={R}
          strokeWidth="7"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - pct)}
        />
      </svg>
      <div className="day-ring-core">
        <div>
          <div className="t-display tnum">{value}</div>
          <div className="t-label c-muted mt-1">{showTotal ? `of ${total} ${caption}` : caption}</div>
        </div>
      </div>
    </div>
  );
}
