"use client";
import { useEffect, type ReactNode } from "react";
import { LiquidGlass } from "./LiquidGlass";
export function GlassModal({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: ReactNode }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex animate-fade items-end justify-center bg-[rgba(3,4,8,.55)] md:items-center" onClick={onClose}>
      <LiquidGlass level={3} role="dialog" aria-modal="true" aria-label={label} onClick={(e: React.MouseEvent) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-[560px] animate-sheet overflow-auto !rounded-b-none !rounded-t-g32 p-[22px] md:!rounded-g32">
        <div className="-mt-2.5 mb-3.5 flex justify-center md:hidden"><span className="h-1 w-10 rounded-full bg-white/25" /></div>
        {children}
      </LiquidGlass>
    </div>
  );
}
