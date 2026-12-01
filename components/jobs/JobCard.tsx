"use client";
import { ChevronRight } from "lucide-react";
import type { Job } from "@/lib/types";
import { LiquidGlass } from "../glass/LiquidGlass";
import { JobStatus } from "./JobStatus";
export function JobCard({ job, onOpen }: { job: Job; onOpen: () => void }) {
  return (
    <LiquidGlass as="button" interactive onClick={onOpen} className="flex w-full flex-col gap-0.5 px-5 py-[18px] text-left">
      <b className="text-base font-semibold">{job.title}</b>
      <span className="text-[13px] text-tx2">{job.agent}</span><span className="text-[13px] text-tx2">{job.project}</span>
      <div className="mt-3.5 flex items-center gap-2 text-[13px] text-tx2"><JobStatus status={job.status} />{job.when}<ChevronRight className="ml-auto h-5 w-5 text-tx3" strokeWidth={1.6} /></div>
    </LiquidGlass>
  );
}
