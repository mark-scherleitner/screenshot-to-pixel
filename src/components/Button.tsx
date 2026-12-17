import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "signal" | "ghost" | "on-dark";
type Shape = "pill" | "round-sm" | "round" | "round-lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  shape?: Shape;
};

export function buttonClass(variant: Variant = "secondary", shape: Shape = "pill") {
  return cn(
    "btn",
    `btn-${variant}`,
    shape === "round-sm" && "btn-round-sm",
    shape === "round" && "btn-round",
    shape === "round-lg" && "btn-round-lg",
  );
}

export function Button({ variant, shape, className, type, ...props }: ButtonProps) {
  return <button type={type ?? "button"} className={cn(buttonClass(variant, shape), className)} {...props} />;
}
