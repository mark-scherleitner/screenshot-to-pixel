import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ChipProps = {
  children: ReactNode;
  tone?: "neutral" | "plus" | "minus";
  active?: boolean;
  onClick?: () => void;
  className?: string;
};

export function Chip({ children, tone = "neutral", active = false, onClick, className }: ChipProps) {
  const cls = cn("chip", tone === "plus" && "chip-plus", tone === "minus" && "chip-minus", active && "is-active", className);
  if (onClick) {
    return (
      <button type="button" className={cls} onClick={onClick} aria-pressed={active}>
        {children}
      </button>
    );
  }
  return <span className={cls}>{children}</span>;
}
