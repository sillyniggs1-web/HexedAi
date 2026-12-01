"use client";
import { Plus, Square } from "lucide-react";
import { LiquidGlass } from "../glass/LiquidGlass";
import { useApp } from "@/lib/store";
export function FloatingAction() {
  const { view, activeJob, stopJob, setComposerOpen } = useApp();
  const stop = view === "job" && activeJob?.status === "running";
  return (
    <LiquidGlass as="button" level={4} interactive onClick={() => (stop ? stopJob() : setComposerOpen(true))}
      className="fixed bottom-[calc(98px+env(safe-area-inset-bottom,0px))] right-[18px] z-[19] flex h-14 animate-sheet items-center gap-2.5 !rounded-[28px] px-[22px] md:bottom-7 md:right-8">
      {stop ? <><Square className="h-5 w-5 text-bad" strokeWidth={1.6} />Stop Agent</> : <><Plus className="h-5 w-5" strokeWidth={1.6} />New Task</>}
    </LiquidGlass>
  );
}
