"use client";
import { useId, useState } from "react";
import { ChevronRight } from "lucide-react";
import { LiquidGlass } from "./LiquidGlass";

interface Props { label: string; value: string; options: string[]; onChange: (v: string) => void }
export function GlassSelect({ label, value, options, onChange }: Props) {
  const [open, setOpen] = useState(false); const id = useId();
  return (
    <div>
      <div className="mx-1 mb-1.5 mt-4 text-[13px] text-tx2" id={id}>{label}</div>
      <LiquidGlass as="button" type="button" interactive aria-haspopup="listbox" aria-expanded={open} aria-labelledby={id}
        onClick={() => setOpen(!open)} className="flex h-14 w-full items-center !rounded-[20px] px-[18px] text-left">
        <span>{value}</span><ChevronRight className={`ml-auto h-5 w-5 text-tx3 transition-transform ${open ? "rotate-90" : ""}`} strokeWidth={1.6} />
      </LiquidGlass>
      {open && (
        <LiquidGlass level={3} role="listbox" className="mt-1.5 animate-rise !rounded-[22px] p-1.5">
          {options.map((o) => (
            <button key={o} role="option" aria-selected={o === value} onClick={() => { onChange(o); setOpen(false); }}
              className={`flex h-[46px] w-full items-center rounded-2xl px-3.5 text-left hover:bg-ac/20 ${o === value ? "bg-ac/20" : ""}`}>{o}</button>
          ))}
        </LiquidGlass>
      )}
    </div>
  );
}
