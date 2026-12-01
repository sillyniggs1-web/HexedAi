"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { MODELS } from "./data";
import { AGENTS as REGISTRY } from "./agents";
import type { Agent, Ambient, GitHubRepo, Job, View } from "./types";

interface Ctx {
  view: View; go: (v: View) => void;
  jobs: Job[]; jobId: string; openJob: (id: string) => void; activeJob?: Job;
  agent: string | null; toggleAgent: (n: string) => void;
  draft: { project: string; branch: string; agent: string; model: string; text: string };
  setDraft: (d: Partial<Ctx["draft"]>) => void;
  repos: GitHubRepo[]; branches: string[]; reposLoading: boolean; branchesLoading: boolean;
  github: { authenticated: boolean; user: { login: string; avatar_url: string; html_url: string; name: string | null } | null; loading: boolean };
  refreshGithub: () => Promise<void>; loadBranches: (fullName: string) => Promise<void>; logoutGithub: () => Promise<void>; refreshJobs: () => Promise<void>; cancelJob: (id: string) => Promise<void>; retryJob: (id: string) => Promise<void>;
  composerOpen: boolean; setComposerOpen: (o: boolean) => void; runTask: () => Promise<void>; stopJob: () => void;
  steps: number; log: string[]; ambient: Ambient;
  toast: string | null; flash: (m: string) => void;
  prefs: { motion: boolean; blur: boolean }; setPref: (k: "motion" | "blur", v: boolean) => void;
  agents: Agent[];
}
const C = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(C); if (!c) throw new Error("AppProvider missing"); return c; };

export function AppProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<View>("home");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobId, setJobId] = useState("");
  const [agent, setAgent] = useState<string | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [branches, setBranches] = useState<string[]>([]);
  const [reposLoading, setReposLoading] = useState(false);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [agents, setAgents] = useState<Agent[]>(REGISTRY);
  const [github, setGithub] = useState<Ctx["github"]>({ authenticated: false, user: null, loading: true });
  const [draft, setD] = useState({ project: "", branch: "", agent: REGISTRY.find((a) => a.available)?.name || "Claude Code", model: MODELS[0], text: "" });
  const [composerOpen, setComposerOpen] = useState(false);
  const [steps, setSteps] = useState(0); const [log, setLog] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [prefs, setPrefs] = useState({ motion: true, blur: true });

  const flash = useCallback((m: string) => { setToast(m); window.setTimeout(() => setToast(null), 2600); }, []);
  const refreshGithub = useCallback(async () => {
    setGithub((g) => ({ ...g, loading: true }));
    try {
      const r = await fetch("/api/auth/session", { cache: "no-store" }); const data = await r.json();
      setGithub({ authenticated: !!data.authenticated, user: data.user || null, loading: false });
      if (data.authenticated) {
        setReposLoading(true); const rr = await fetch("/api/github/repos", { cache: "no-store" }); const rd = await rr.json();
        if (rr.ok) setRepos(rd.repositories || []); else flash(rd.error || "Unable to load repositories");
        setReposLoading(false);
      } else { setRepos([]); setBranches([]); }
    } catch { setGithub({ authenticated: false, user: null, loading: false }); setReposLoading(false); }
  }, [flash]);

  useEffect(() => {
    void refreshGithub();
    fetch("/api/agents", { cache: "no-store" }).then((r) => r.ok ? r.json() : null).then((d) => { if (d?.agents) setAgents(d.agents); }).catch(() => undefined);
  }, [refreshGithub]);
  useEffect(() => { document.documentElement.style.setProperty("--b", prefs.blur ? "18px" : "0px"); }, [prefs.blur]);

  const loadBranches = useCallback(async (fullName: string) => {
    const [owner, repo] = fullName.split("/"); if (!owner || !repo) return;
    setBranchesLoading(true);
    try {
      const r = await fetch(`/api/github/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/branches`, { cache: "no-store" });
      const d = await r.json();
      if (r.ok) { const names = (d.branches || []).map((b: { name: string }) => b.name); setBranches(names); setD((x) => ({ ...x, branch: names.includes(x.branch) ? x.branch : names[0] || "" })); }
      else flash(d.error || "Unable to load branches");
    } finally { setBranchesLoading(false); }
  }, [flash]);

  const refreshJobs = useCallback(async () => {
    if (!github.authenticated) return;
    try {
      const r = await fetch("/api/jobs", { cache: "no-store" }); const d = await r.json();
      if (r.ok) {
        setJobs((d.jobs || []).map((j: any) => ({ ...j, when: j.when ? new Date(j.when).toLocaleString() : "now" })));
      }
    } catch { /* transient */ }
  }, [github.authenticated]);

  useEffect(() => {
    if (!github.authenticated || !repos.length) return;
    if (!draft.project) setD((d) => ({ ...d, project: repos[0].full_name, branch: repos[0].defaultBranch }));
  }, [github.authenticated, repos, draft.project]);
  useEffect(() => { if (draft.project && github.authenticated) void loadBranches(draft.project); }, [draft.project, github.authenticated, loadBranches]);

  const logoutGithub = useCallback(async () => { await fetch("/api/auth/github/logout", { method: "POST" }); setGithub({ authenticated: false, user: null, loading: false }); setRepos([]); setBranches([]); flash("GitHub disconnected"); }, [flash]);
  const patch = (id: string, p: Partial<Job>) => setJobs((js) => js.map((j) => j.id === id ? { ...j, ...p } : j));

  const runTask = useCallback(async () => {
    if (!github.authenticated) { flash("Connect GitHub before starting an agent"); return; }
    if (!draft.project || !draft.branch || !draft.text.trim()) { flash("Choose a repository, branch, and task"); return; }
    const selected = agents.find((a) => a.name === draft.agent);
    if (!selected?.available) { flash("That agent is not enabled yet"); return; }
    try {
      const response = await fetch("/api/jobs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ repository: draft.project, branch: draft.branch, agent: selected.id, model: draft.model === "Automatic" ? "auto" : draft.model, task: draft.text, output: "pull_request" }) });
      const data = await response.json();
      if (!response.ok) { flash(data.error || "Unable to start agent"); return; }
      const remote = data.job;
      const job: Job = { id: remote.id, title: draft.text.trim().slice(0, 48), agent: draft.agent, project: draft.project, branch: draft.branch, task: draft.text.trim(), model: remote.model, output: remote.output, status: "queued", when: "now" };
      setJobs((j) => [job, ...j]); setJobId(job.id); setView("job"); setComposerOpen(false); setD((d) => ({ ...d, text: "" })); setSteps(0); setLog(["job accepted — GitHub Actions workflow dispatched", `repository: ${job.project}`, `base branch: ${job.branch}`, `agent: ${job.agent}`, "waiting for runner..."]); flash("Agent started");
    } catch { flash("Unable to reach HexedAI job service"); }
  }, [github.authenticated, draft, agents, flash]);

  useEffect(() => {
    if (github.authenticated) void refreshJobs();
  }, [github.authenticated, refreshJobs]);

  useEffect(() => {
    const current = jobs.find((j) => j.id === jobId);
    if (!current || !github.authenticated || ["completed", "failed", "cancelled"].includes(current.status)) return;
    const poll = async () => {
      try {
        const q = new URLSearchParams({ repository: current.project, job_id: current.id });
        const r = await fetch(`/api/jobs?${q}`, { cache: "no-store" }); const d = await r.json();
        if (!r.ok || !d.job) return;
        const next = d.job;
        patch(current.id, { status: next.status, workflowRunId: next.workflow_run_id, url: next.url, pullRequest: next.pull_request || null, error: next.error || null });
        if (next.status === "running") setLog((l) => l.includes("GitHub Actions runner started") ? l : [...l, "GitHub Actions runner started", "Free Claude Code is preparing the agent..."]);
        try {
          const lr = await fetch(`/api/jobs/${encodeURIComponent(current.id)}/logs`, { cache: "no-store" });
          const ld = await lr.json();
          if (lr.ok && Array.isArray(ld.lines) && ld.lines.length) setLog(ld.lines);
        } catch { /* transient */ }
        if (next.status === "completed") { setLog((l) => [...l, "GitHub Actions completed successfully", next.url ? `workflow: ${next.url}` : "job completed"]); setSteps(5); }
        if (next.status === "failed") setLog((l) => [...l, "GitHub Actions reported a failure"]);
      } catch { /* transient polling failure */ }
    };
    void poll(); const timer = window.setInterval(poll, 5000); return () => window.clearInterval(timer);
  }, [jobs, jobId, github.authenticated]);

  const cancelJob = useCallback(async (id: string) => {
    const r = await fetch(`/api/jobs/${encodeURIComponent(id)}/cancel`, { method: "POST" }); const d = await r.json();
    if (!r.ok) { flash(d.error || "Unable to cancel job"); return; }
    patch(id, { status: "cancelled" }); flash("Job cancelled");
  }, [flash]);
  const retryJob = useCallback(async (id: string) => {
    const r = await fetch(`/api/jobs/${encodeURIComponent(id)}/retry`, { method: "POST" }); const d = await r.json();
    if (!r.ok) { flash(d.error || "Unable to retry job"); return; }
    const remote = d.job; const old = jobs.find((j) => j.id === id);
    const job: Job = { ...old!, ...remote, id: remote.id, status: "queued", when: "now" };
    setJobs((j) => [job, ...j]); setJobId(job.id); setView("job"); setLog(["retry accepted — GitHub Actions workflow dispatched", `repository: ${job.project}`, `agent: ${job.agent}`, "waiting for runner..."]); flash("Job retried");
  }, [flash, jobs]);
  useEffect(() => {
    if (!jobId || !github.authenticated) return;
    fetch(`/api/jobs/${encodeURIComponent(jobId)}/logs`, { cache: "no-store" }).then((r) => r.json()).then((d) => { if (Array.isArray(d.lines) && d.lines.length) setLog(d.lines); }).catch(() => undefined);
  }, [jobId, github.authenticated]);

  const stopJob = () => { if (jobId) void cancelJob(jobId); };
  const running = jobs.some((j) => j.status === "running");
  const ambient: Ambient = running ? "running" : jobs.some((j) => j.status === "completed") ? "done" : agent ? "selected" : "idle";
  const value = useMemo<Ctx>(() => ({ view, go: setView, jobs, jobId, openJob: (id) => { setJobId(id); setView("job"); }, activeJob: jobs.find((j) => j.id === jobId), agent, toggleAgent: (n) => { setAgent((a) => a === n ? null : n); setD((d) => ({ ...d, agent: n })); }, draft, setDraft: (p) => setD((d) => ({ ...d, ...p })), repos, branches, reposLoading, branchesLoading, github, refreshGithub, loadBranches, logoutGithub, refreshJobs, cancelJob, retryJob, composerOpen, setComposerOpen, runTask, stopJob, steps, log, ambient, toast, flash, prefs, setPref: (k, v) => setPrefs((p) => ({ ...p, [k]: v })), agents }), [view, jobs, jobId, agent, draft, repos, branches, reposLoading, branchesLoading, github, composerOpen, steps, log, ambient, toast, prefs, agents, refreshGithub, loadBranches, logoutGithub, refreshJobs, cancelJob, retryJob, runTask]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
export { REGISTRY as AGENTS };
