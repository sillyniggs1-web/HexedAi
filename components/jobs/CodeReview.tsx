"use client";
import { useEffect, useState } from "react";
import { ExternalLink, FileCode2, GitCommit, GitPullRequest, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { LiquidGlass } from "../glass/LiquidGlass";
import type { JobChanges, JobReview } from "@/lib/types";

function Patch({ patch }: { patch?: string | null }) {
  if (!patch) return <div className="px-4 py-3 text-xs text-tx3">Binary or generated file — GitHub did not provide an inline patch.</div>;
  return <pre className="max-h-[520px] overflow-auto px-4 py-3 font-mono text-[12px] leading-[1.65]">{patch.split("\n").map((line, i) => <div key={i} className={line.startsWith("+") && !line.startsWith("+++") ? "bg-ok/10 text-[#b6f5dc]" : line.startsWith("-") && !line.startsWith("---") ? "bg-bad/10 text-[#ffc0c8]" : "text-tx3"}>{line || " "}</div>)}</pre>;
}

export function CodeReview({ jobId }: { jobId: string }) {
  const [changes, setChanges] = useState<JobChanges | null>(null);
  const [review, setReview] = useState<JobReview | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [a,b] = await Promise.all([fetch(`/api/jobs/${encodeURIComponent(jobId)}/changes`, { cache: "no-store" }), fetch(`/api/jobs/${encodeURIComponent(jobId)}/pull-request`, { cache: "no-store" })]);
        const ad = await a.json(); const bd = await b.json();
        if (cancelled) return;
        if (a.ok) setChanges(ad); else if (ad.error && !/No HexedAI changes/.test(ad.error)) setError(ad.error);
        if (b.ok) setReview(bd);
      } catch { if (!cancelled) setError("Unable to load the code review data."); }
    };
    void load(); const timer = window.setInterval(load, 8000); return () => { cancelled = true; window.clearInterval(timer); };
  }, [jobId]);
  return <div className="space-y-4">
    {error && <LiquidGlass level={1} className="p-4 text-sm text-red-200">{error}</LiquidGlass>}
    {review && <LiquidGlass level={1} className="space-y-4 p-5">
      <div className="flex flex-wrap items-center gap-3">
        {review.tests.status === "passed" ? <CheckCircle2 className="h-5 w-5 text-ok" /> : review.tests.status === "failed" ? <XCircle className="h-5 w-5 text-bad" /> : <Loader2 className="h-5 w-5 animate-spin text-ac" />}
        <div><b>Tests</b><div className="text-xs text-tx2">{review.tests.status === "not_available" ? "No test job result reported yet." : review.tests.conclusion || review.tests.status}</div></div>
      </div>
      {review.tests.jobs.length > 0 && <div className="space-y-2">{review.tests.jobs.map((t) => <div key={t.name} className="flex items-center gap-2 text-sm"><span className={t.conclusion === "success" ? "text-ok" : t.conclusion ? "text-bad" : "text-tx2"}>●</span>{t.name}<span className="ml-auto text-xs text-tx3">{t.conclusion || t.status}</span>{t.html_url && <a href={t.html_url} target="_blank" rel="noreferrer"><ExternalLink className="h-3.5 w-3.5" /></a>}</div>)}</div>}
      <div className="flex flex-wrap gap-2">{review.commit && <a href={review.commit.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-xs hover:bg-white/5"><GitCommit className="h-4 w-4" />{review.commit.sha.slice(0,7)}<ExternalLink className="h-3.5 w-3.5" /></a>}{review.pullRequest && <a href={review.pullRequest.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-xs hover:bg-white/5"><GitPullRequest className="h-4 w-4" />PR #{review.pullRequest.number}<ExternalLink className="h-3.5 w-3.5" /></a>}</div>
    </LiquidGlass>}
    {changes && <LiquidGlass level={1} className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-5 py-4"><FileCode2 className="h-5 w-5 text-ac" /><b>Changes</b><span className="text-xs text-ok">+{changes.totalAdditions}</span><span className="text-xs text-bad">-{changes.totalDeletions}</span><span className="text-xs text-tx3">{changes.files.length} file{changes.files.length === 1 ? "" : "s"}</span></div>
      <div>{changes.files.map((file) => <details key={file.filename} open className="border-b border-white/5 last:border-0"><summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-3 text-sm"><span className="truncate font-mono">{file.filename}</span><span className="ml-auto shrink-0 text-xs text-ok">+{file.additions}</span><span className="text-xs text-bad">-{file.deletions}</span></summary><Patch patch={file.patch} /></details>)}</div>
    </LiquidGlass>}
  </div>;
}
