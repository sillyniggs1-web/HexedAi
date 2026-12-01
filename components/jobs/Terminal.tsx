import { LiquidGlass } from "../glass/LiquidGlass";
export function Terminal({ lines, working }: { lines: string[]; working: boolean }) {
  return (
    <LiquidGlass level={3} className="overflow-hidden">
      <div className="border-b border-white/10 px-[18px] py-3 text-[11px] font-semibold tracking-[.14em] text-tx3">TERMINAL</div>
      <pre className="min-h-[140px] overflow-x-auto px-[18px] py-4 font-mono text-[13px] leading-[1.8] text-[#c8ceea]">
        {lines.map((l, i) => <div key={i}><span className="text-ac">$</span> {l}</div>)}
        {working && <div className="mt-1"><span className="text-ac">●</span> Agent working</div>}
      </pre>
    </LiquidGlass>
  );
}
