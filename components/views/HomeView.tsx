"use client";
import { useEffect, useState } from "react";
import { ChevronRight, Plus } from "lucide-react";
import { useApp } from "@/lib/store";
import { LiquidGlass } from "../glass/LiquidGlass";
import { GlassButton } from "../glass/GlassButton";
import { AgentSelector } from "../agents/AgentSelector";
import { JobCard } from "../jobs/JobCard";
import { ProjectCard } from "../projects/ProjectCard";
import { Section, JOB_GRID } from "./Section";
export function HomeView() {
  const { jobs, openJob, setComposerOpen, repos, github } = useApp();
  const [hi, setHi] = useState("Good evening.");
  useEffect(() => { const h = new Date().getHours(); setHi(h < 5 ? "Good evening." : h < 12 ? "Good morning." : h < 18 ? "Good afternoon." : "Good evening."); }, []);
  const active = jobs.filter((j) => j.status === "running");
  return (
    <div className="mx-auto max-w-[980px] animate-rise 2xl:max-w-[1180px]">
      <p className="mb-1 mt-2 text-tx2">{hi}</p>
      <h1 className="text-[clamp(34px,7vw,52px)] font-semibold leading-[1.08] tracking-tight">Build with AI.<br /><span className="text-tx3">Ship faster.</span></h1>
      <LiquidGlass as="button" interactive onClick={() => setComposerOpen(true)}
        className="mt-[22px] flex w-full items-center gap-3.5 !rounded-g28 !border-ac/45 px-[22px] py-5 text-left [--bg-g:rgba(124,140,255,.2)]">
        <span className="grid h-12 w-12 place-items-center rounded-[18px] bg-gradient-to-br from-ac to-ac2 shadow-[0_6px_24px_rgba(124,140,255,.5)]"><Plus className="h-5 w-5" strokeWidth={1.8} /></span>
        <span><b className="block text-lg font-semibold">New Agent Task</b><span className="text-[13px] text-tx2">Pick a project, an agent, and describe it</span></span>
        <ChevronRight className="ml-auto h-5 w-5 text-tx3" strokeWidth={1.6} />
      </LiquidGlass>
      <Section title="Active Agents" aside={`${active.length} running`}>
        {active.length ? <div className={JOB_GRID}>{active.map((j) => <JobCard key={j.id} job={j} onOpen={() => openJob(j.id)} />)}</div> : (
          <LiquidGlass level={1} className="flex flex-col items-center gap-1.5 px-5 py-10 text-center">
            <span className="mb-[22px] grid h-16 w-16 rotate-45 place-items-center rounded-[20px] border border-white/20 bg-gradient-to-br from-ac/25 to-transparent"><span className="h-6 w-6 rounded-lg border border-white/20" /></span>
            <b>No active agents</b><span className="mb-4 text-sm text-tx2">Start your first coding task.</span>
            <GlassButton variant="primary" onClick={() => setComposerOpen(true)}><Plus className="h-5 w-5" strokeWidth={1.6} />New Agent Task</GlassButton>
          </LiquidGlass>)}
      </Section>
      <Section title="Agents"><AgentSelector /></Section>
      <Section title="Recent Tasks"><div className={JOB_GRID}>{jobs.filter((j) => j.status !== "running").map((j) => <JobCard key={j.id} job={j} onOpen={() => openJob(j.id)} />)}</div></Section>
      <Section title="Projects"><div className="-mx-[18px] flex snap-x gap-3 overflow-x-auto px-[18px] pb-3.5 [scrollbar-width:none] md:-mx-7 md:px-7">
        {repos.length ? repos.map((r) => <ProjectCard key={r.full_name} name={r.full_name} tasks={jobs.filter((j) => j.project === r.full_name).length} className="w-[250px] flex-none snap-start" />) : <LiquidGlass level={1} className="px-5 py-8 text-sm text-tx2">{github.authenticated ? "No GitHub repositories available." : "Connect GitHub to load your repositories."}</LiquidGlass>}</div></Section>
    </div>
  );
}
