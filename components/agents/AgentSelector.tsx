"use client";
import { useApp } from "@/lib/store";
import { AgentCard } from "./AgentCard";
export function AgentSelector({ layout = "row" }: { layout?: "row" | "grid" }) {
  const { agent, toggleAgent, jobs, flash, agents } = useApp();
  const cards = agents.map((a) => (
    <AgentCard key={a.name} agent={a} selected={agent === a.name} running={jobs.some((j) => j.agent === a.name && j.status === "running")}
      className={layout === "row" ? "w-[188px] flex-none snap-start" : ""} onSelect={() => { toggleAgent(a.name); if (agent !== a.name) flash(`${a.name} selected`); }} />));
  return layout === "row"
    ? <div className="-mx-[18px] flex snap-x snap-mandatory gap-3 overflow-x-auto px-[18px] pb-3.5 pt-1 [scrollbar-width:none] md:-mx-7 md:px-7">{cards}</div>
    : <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-3">{cards}</div>;
}
