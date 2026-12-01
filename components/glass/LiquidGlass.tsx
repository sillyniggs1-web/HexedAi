"use client";
import { createElement, type ElementType, type HTMLAttributes, type ReactNode, type PointerEvent } from "react";

export interface LiquidGlassProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  /** 1 background · 2 surface · 3 elevated · 4 floating */
  level?: 1 | 2 | 3 | 4;
  selected?: boolean;
  interactive?: boolean;
  children?: ReactNode;
  [key: string]: unknown;
}

/** Base glass material. Tracks the pointer to move the specular highlight. */
export function LiquidGlass({ as = "div", level = 2, selected, interactive, className = "", children, ...rest }: LiquidGlassProps) {
  const onMove = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  const cls = `glass glass-${level} ${interactive ? "glass-tap" : ""} ${selected ? "glass-sel" : ""} ${className}`;
  return createElement(as, { ...rest, className: cls, onPointerMove: onMove }, children);
}
