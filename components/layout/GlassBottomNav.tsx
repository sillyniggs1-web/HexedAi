"use client";
import { LiquidGlass } from "../glass/LiquidGlass";
import { useApp } from "@/lib/store";
import { NAV, isActive } from "./nav-items";
export function GlassBottomNav() {
  const { view, go } = useApp();
  return (
    <LiquidGlass as="nav" level={3} aria-label="Primary" className="fixed bottom-[calc(14px+env(safe-area-inset-bottom,0px))] left-1/2 z-20 flex w-[min(400px,calc(100%-28px))] -translate-x-1/2 !rounded-g32 p-1.5 md:hidden">
      {NAV.map(({ v, label, Icon }) => (
        <button key={v} onClick={() => go(v)} aria-current={isActive(view, v) ? "page" : undefined}
          className={`flex h-[58px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[26px] text-[11px] transition duration-300 ease-spring active:scale-90 ${isActive(view, v) ? "bg-ac/25 text-white ring-1 ring-ac/40" : "text-tx2"}`}>
          <Icon className="h-5 w-5" strokeWidth={1.6} />{label}
        </button>))}
    </LiquidGlass>
  );
}
