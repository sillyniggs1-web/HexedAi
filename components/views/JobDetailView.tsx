"use client";
import { ChevronLeft, ExternalLink, RotateCcw, Square } from "lucide-react";
import { useApp } from "@/lib/store";
import { LiquidGlass } from "../glass/LiquidGlass";
import { ChatMessage } from "../chat/ChatMessage";
import { AgentActivity } from "../jobs/AgentActivity";
import { JobStatus } from "../jobs/JobStatus";
import { Terminal } from "../jobs/Terminal";
import { Section } from "./Section";
import { CodeReview } from "../jobs/CodeReview";
export function JobDetailView() {
  const { activeJob: j, go, steps, log, stopJob, retryJob } = useApp();
  if (!j) return null;
  const active = j.status === "running" || j.status === "queued" || j.status === "testing" || j.status === "starting";
  return (
    <div className="mx-auto max-w-[980px] animate-rise">
      <LiquidGlass as="button" level={1} interactive onClick={() => go("jobs")} className="mb-2 mt-1 inline-flex h-11 items-center gap-1.5 !rounded-full pl-2.5 pr-4"><ChevronLeft className="h-5 w-5" strokeWidth={1.6} />Jobs</LiquidGlass>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3"><div><h1 className="mb-1.5 text-[clamp(26px,5vw,38px)] font-semibold leading-tight tracking-tight">{j.title}</h1><p className="flex flex-wrap items-center gap-2 text-sm text-tx2">{j.agent} · {j.project} · {j.branch} <JobStatus status={j.status} /></p></div><div className="flex gap-2">{active && <LiquidGlass as="button" level={1} interactive onClick={stopJob} className="inline-flex h-10 items-center gap-2 px-4 text-sm"><Square className="h-4 w-4" />Cancel</LiquidGlass>}{!active && <LiquidGlass as="button" level={1} interactive onClick={() => void retryJob(j.id)} className="inline-flex h-10 items-center gap-2 px-4 text-sm"><RotateCcw className="h-4 w-4" />Retry</LiquidGlass>}</div></div>
      <ChatMessage role="user">{j.task || j.title}</ChatMessage>
      {j.error && <LiquidGlass level={1} className="mt-4 border border-red-400/20 p-4 text-sm text-red-200">{j.error}</LiquidGlass>}
      <Section title="Agent activity"><AgentActivity steps={steps} status={j.status} /></Section>
      <Section title="Terminal"><Terminal lines={log.length ? log : ["waiting for GitHub Actions…"]} working={active} /></Section>
      <Section title="Code review"><CodeReview jobId={j.id} /></Section>
      <Section title="Result">
        <LiquidGlass level={1} className="space-y-3 p-5 text-sm">
          {j.url && <a href={j.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-ac hover:underline">Open GitHub Actions run <ExternalLink className="h-4 w-4" /></a>}
          {j.pullRequest && <a href={j.pullRequest.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-ac hover:underline">Pull Request #{j.pullRequest.number}: {j.pullRequest.title} <ExternalLink className="h-4 w-4" /></a>}
          {!j.url && !j.pullRequest && <span className="text-tx2">The runner result will appear here when GitHub Actions reports back.</span>}
        </LiquidGlass>
      </Section>
    </div>);
}
