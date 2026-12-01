import type { ReactNode } from "react";
import { LiquidGlass } from "./LiquidGlass";
interface Props { children: ReactNode; variant?: "glass" | "primary" | "danger"; className?: string; onClick?: () => void; "aria-label"?: string }
export function GlassButton({ variant = "glass", className = "", children, ...p }: Props) {
  const v = variant === "primary" ? "!border-transparent bg-gradient-to-br from-ac to-ac2 shadow-[0_8px_28px_-4px_rgba(124,140,255,.6),inset_0_1px_0_rgba(255,255,255,.4)] hover:brightness-110"
    : variant === "danger" ? "text-bad !border-bad/40" : "";
  return <LiquidGlass as="button" type="button" interactive level={variant === "glass" ? 1 : 2}
    className={`inline-flex h-12 items-center justify-center gap-2 !rounded-3xl px-6 font-medium ${v} ${className}`} {...p}>{children}</LiquidGlass>;
}
