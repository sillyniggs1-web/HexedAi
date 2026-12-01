export type Status = "queued" | "starting" | "running" | "testing" | "completed" | "failed" | "cancelled";
export type View = "home" | "agents" | "jobs" | "settings" | "job";
export interface Agent { id: string; name: string; description?: string; c1: string; c2: string; command?: string; available?: boolean; executionStatus?: "verified" | "registered"; nativeBinary?: string; installHint?: string }
export interface Job {
  id: string; title: string; agent: string; project: string; branch?: string; task?: string; model?: string; output?: string; status: Status; when: string;
  workflowRunId?: number; url?: string; error?: string | null;
  pullRequest?: { number: number; url: string; title: string; state: string } | null;
}
export interface JobChangeFile { filename: string; status: string; additions: number; deletions: number; changes: number; patch?: string | null; raw_url?: string; blob_url?: string; }
export interface JobChanges { base: string; head: string; aheadBy: number; behindBy: number; files: JobChangeFile[]; totalAdditions: number; totalDeletions: number; totalChanges: number; commit?: { sha: string; url: string; message: string } | null; }
export interface JobReview {
  pullRequest?: { number: number; url: string; title: string; state: string; draft: boolean; merged: boolean; head: string; base: string } | null;
  commit?: { sha: string; url: string; message: string } | null;
  tests: { status: string; conclusion: string | null; jobs: Array<{ name: string; status: string; conclusion: string | null; html_url?: string }> };
}
export type Ambient = "idle" | "selected" | "running" | "done";
export interface GitHubRepo { id: number; full_name: string; name: string; owner: string; defaultBranch: string; private: boolean; url: string; description: string | null }
