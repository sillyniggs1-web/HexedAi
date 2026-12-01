"use client";
import { ArrowRight } from "lucide-react";
import { AGENTS, MODELS } from "@/lib/data";
import { useApp } from "@/lib/store";
import { GlassModal } from "../glass/GlassModal";
import { GlassSelect } from "../glass/GlassSelect";
import { GlassInput } from "../glass/GlassInput";
import { GlassButton } from "../glass/GlassButton";
import { ProjectSelector } from "../projects/ProjectSelector";
export function TaskComposer() {
  const { composerOpen, setComposerOpen, draft, setDraft, runTask, branches, branchesLoading } = useApp();
  return (
    <GlassModal open={composerOpen} onClose={() => setComposerOpen(false)} label="New Agent Task">
      <h3 className="text-xl font-semibold">New Agent Task</h3>
      <p className="text-sm text-tx2">Describe what you want built or fixed.</p>
      <ProjectSelector value={draft.project} onChange={(project) => setDraft({ project })} />
      <GlassSelect label="Agent" value={draft.agent} options={AGENTS.filter((a) => a.available !== false).map((a) => a.name)} onChange={(agent) => setDraft({ agent })} />
      <GlassSelect label="Branch" value={draft.branch || (branchesLoading ? "Loading branches…" : "Select branch")} options={branches.length ? branches : ["No branches found"]} onChange={(branch) => setDraft({ branch })} />
      <GlassSelect label="Model" value={draft.model} options={MODELS} onChange={(model) => setDraft({ model })} />
      <div className="mx-1 mb-1.5 mt-4 text-[13px] text-tx2">What should the agent do?</div>
      <GlassInput autoFocus value={draft.text} onChange={(e) => setDraft({ text: e.target.value })} placeholder="Describe your task..." aria-label="Task description" />
      <div className="mt-[18px] flex justify-end gap-2.5">
        <GlassButton onClick={() => setComposerOpen(false)}>Cancel</GlassButton>
        <GlassButton variant="primary" onClick={runTask}>Run Agent <ArrowRight className="h-5 w-5" strokeWidth={1.6} /></GlassButton>
      </div>
    </GlassModal>
  );
}
