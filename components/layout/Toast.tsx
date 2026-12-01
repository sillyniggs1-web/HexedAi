"use client";
import { Check } from "lucide-react";
import { LiquidGlass } from "../glass/LiquidGlass";
import { useApp } from "@/lib/store";
export function Toast() {
  const { toast } = useApp();
  return (
    <LiquidGlass level={4} role="status" className={`fixed left-1/2 top-[calc(16px+env(safe-area-inset-top,0px))] z-[60] flex -translate-x-1/2 items-center gap-2.5 !rounded-full px-[22px] py-3 transition-transform duration-[450ms] ease-spring ${toast ? "translate-y-0" : "-translate-y-24"}`}>
      <Check className="h-5 w-5 text-ok" strokeWidth={1.6} />{toast}
    </LiquidGlass>
  );
}
