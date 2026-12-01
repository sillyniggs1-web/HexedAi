"use client";
import { LiquidGlass } from "../glass/LiquidGlass";
import { useApp } from "@/lib/store";
import { NAV, isActive } from "./nav-items";
export function GlassNavigation() {
  const { view, go, jobs } = useApp();
  return (
    <aside className="hidden w-[230px] flex-none pb-5 pl-[18px] md:block">
      <LiquidGlass as="nav" level={1} aria-label="Primary" className="flex h-full flex-col gap-1 !rounded-g28 p-3">
        {NAV.map(({ v, label, Icon }) => (
          <button key={v} onClick={() => go(v)} aria-current={isActive(view, v) ? "page" : undefined}
            className={`flex h-12 w-full items-center gap-3 rounded-[18px] px-4 text-left transition hover:bg-white/10 ${isActive(view, v) ? "bg-ac/20 text-white ring-1 ring-ac/40" : "text-tx2"}`}>
            <Icon className="h-5 w-5" strokeWidth={1.6} />{label}
          </button>))}
        <div className="flex-1" /><div className="px-4 py-3 text-[13px] text-tx2">{jobs.filter((j) => j.status === "running").length} agent(s) working</div>
      </LiquidGlass>
    </aside>
  );
}
