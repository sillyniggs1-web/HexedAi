import { STEPS } from "@/lib/data";
import type { Status } from "@/lib/types";
import { LiquidGlass } from "../glass/LiquidGlass";
export function AgentActivity({ steps, status }: { steps: number; status: Status }) {
  const n = status === "running" ? steps : status === "completed" ? 5 : 3;
  return (
    <LiquidGlass className="!rounded-g28 pb-1">
      <ol className="px-5 pt-[18px]">
        {STEPS.map((s, i) => {
          const dn = i < n, on = i === n && status === "running";
          return (
            <li key={s} className={`relative flex min-h-[42px] items-center gap-3.5 transition-colors duration-500 ${on ? "text-white" : dn ? "text-tx2" : "text-tx3"}`}>
              <i className={`h-3 w-3 flex-none rounded-full border-2 transition-all duration-500 ${on ? "animate-pulseDot border-ac bg-ac shadow-[0_0_14px_#7c8cff]" : dn ? "border-ok bg-ok" : "border-tx3"}`} />{s}
              {i < STEPS.length - 1 && <span className="absolute left-[5px] top-[30px] h-[22px] w-0.5 bg-white/10" />}
            </li>);
        })}
      </ol>
      <div className="mx-5 my-[18px] h-1 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-ac via-ac2 to-[#3ad0ff] transition-[width] duration-700" style={{ width: `${Math.min(100, (n / 5) * 100)}%` }} />
      </div>
    </LiquidGlass>
  );
}
