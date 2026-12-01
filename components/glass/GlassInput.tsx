import type { TextareaHTMLAttributes } from "react";
export function GlassInput({ className = "", ...p }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...p} className={`min-h-[120px] w-full resize-none rounded-[22px] border border-white/10 bg-black/25 px-[18px] py-4 text-[15px] shadow-[inset_0_2px_8px_rgba(0,0,0,.3)] placeholder:text-tx3 focus:border-ac/60 focus:outline-none focus:ring-4 focus:ring-ac/15 ${className}`} />;
}
