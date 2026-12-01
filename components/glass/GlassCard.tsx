import { LiquidGlass, type LiquidGlassProps } from "./LiquidGlass";
export function GlassCard({ className = "", ...p }: LiquidGlassProps) { return <LiquidGlass level={2} className={`p-5 ${className}`} {...p} />; }
