import { DIFF } from "@/lib/data";
import { LiquidGlass } from "../glass/LiquidGlass";
const C = { f: "pt-1.5 text-tx3", a: "bg-ok/10 text-[#b6f5dc]", d: "bg-bad/10 text-[#ffc0c8]" };
export function DiffViewer() {
  return (
    <LiquidGlass className="overflow-x-auto">
      <pre className="min-w-[420px] py-2.5 font-mono text-[12.5px] leading-[1.7]">{DIFF.map((l, i) => <div key={i} className={`whitespace-pre px-[18px] ${C[l.t]}`}>{l.s}</div>)}</pre>
    </LiquidGlass>
  );
}
