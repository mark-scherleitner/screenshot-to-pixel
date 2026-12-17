import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "on-dark";
type Shape = "pill" | "round-sm" | "round" | "round-lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  shape?: Shape;
  shimmer?: boolean;
};

export function buttonClass(variant: Variant = "secondary", shape: Shape = "pill", shimmer = false) {
  return cn(
    "btn",
    `btn-${variant}`,
    shape === "round-sm" && "btn-round-sm",
    shape === "round" && "btn-round",
    shape === "round-lg" && "btn-round-lg",
    shimmer && "btn-shimmer",
  );
}

export function Button({ variant, shape, shimmer, className, type, ...props }: ButtonProps) {
  return <button type={type ?? "button"} className={cn(buttonClass(variant, shape, shimmer), className)} {...props} />;
}
