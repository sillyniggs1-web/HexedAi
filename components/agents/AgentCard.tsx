import { Check, Sparkles } from "lucide-react";
import type { Agent } from "@/lib/types";
import { LiquidGlass } from "../glass/LiquidGlass";
interface Props { agent: Agent; selected: boolean; running: boolean; onSelect: () => void; className?: string }
export function AgentCard({ agent, selected, running, onSelect, className = "" }: Props) {
  return (
    <LiquidGlass as="button" interactive selected={selected} aria-pressed={selected} onClick={onSelect} disabled={agent.available === false}
      title={agent.available === false ? agent.installHint || agent.description : agent.description}
      className={`flex min-h-[164px] ${agent.available === false ? "opacity-50" : ""} flex-col gap-1 p-[18px] text-left ${className}`}>
      <span className="mb-4 grid h-11 w-11 place-items-center rounded-full" style={{ background: `radial-gradient(circle at 30% 25%, #fff8, transparent 40%), linear-gradient(135deg, ${agent.c1}, ${agent.c2})`, boxShadow: `0 6px 20px -4px ${agent.c1}` }}>
        <Sparkles className="h-5 w-5 text-white" strokeWidth={1.6} /></span>
      <b className="text-base font-semibold">{agent.name}</b>
      <span className="text-[13px] text-tx2">AI coding agent</span>
      <span className="mt-auto flex items-center gap-2 text-[13px] text-tx2">
        {selected ? <><Check className="h-4 w-4 text-ac" strokeWidth={1.6} />Selected</> : <><i className={`h-2 w-2 rounded-full ${running ? "animate-pulseDot bg-ac shadow-[0_0_12px_#7c8cff]" : "bg-ok shadow-[0_0_10px_#5fe3b0]"}`} />{running ? "Running" : agent.available === false ? (agent.executionStatus === "registered" ? "Registered · verification pending" : "Unavailable") : "Available"}</>}
      </span>
    </LiquidGlass>
  );
}
