import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { decryptSession, githubFetch, githubFetchText, githubHeaders, sessionCookie } from "@/lib/github";
import { AGENTS } from "@/lib/agents";
import { createJob, getJob, listJobs, updateJob } from "@/lib/job-store";
import { enforceRateLimit, requestOriginAllowed } from "@/lib/security";

type Repo = { default_branch: string; permissions?: { push?: boolean; admin?: boolean; maintain?: boolean } };
type Run = { id: number; name: string | null; status: string; conclusion: string | null; html_url: string; created_at: string; updated_at: string; run_started_at?: string; head_branch: string | null };
type Pull = { number: number; html_url: string; title: string; state: string };
const WORKFLOW_PATH = ".github/workflows/hexed-ai.yml";

async function getToken() { return decryptSession(cookies().get(sessionCookie.name)?.value || ""); }
async function getMe(token: string) { return githubFetch<{ login: string; avatar_url: string; html_url: string }>(token, "/user"); }


function publicJob(row: any) {
  return { id: row.id, title: row.task?.trim().slice(0, 48) || row.id, agent: row.agent, project: row.repository, branch: row.branch, task: row.task, model: row.model, output: row.output, status: row.status, when: row.created_at || "now", workflowRunId: row.workflow_run_id ?? undefined, url: row.url ?? undefined, pullRequest: row.pull_request ?? null, error: row.error ?? null };
}

async function syncJob(token: string, job: any, userId: string) {
  if (!job.workflow_run_id) {
    const [owner, repo] = job.repository.split("/");
    const runs = await githubFetch<{ workflow_runs: Run[] }>(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/workflows/${encodeURIComponent(WORKFLOW_PATH)}/runs?per_page=50&event=workflow_dispatch`);
    const run = runs.workflow_runs.find((r) => r.name === `HexedAI ${job.id}`);
    if (run) job = { ...job, workflow_run_id: run.id, workflow_id: WORKFLOW_PATH, url: run.html_url };
  }
  if (!job.workflow_run_id) return job;
  const [owner, repo] = job.repository.split("/");
  const run = await githubFetch<Run>(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/runs/${job.workflow_run_id}`);
  const status = run.status === "completed" ? (run.conclusion === "success" ? "completed" : run.conclusion === "cancelled" ? "cancelled" : "failed") : run.status === "queued" ? "queued" : "running";
  const patch: any = { status, workflow_run_id: run.id, workflow_id: WORKFLOW_PATH, result: run.conclusion, url: run.html_url, error: status === "failed" ? `GitHub Actions failed (${run.conclusion || "unknown"}).` : null, started_at: run.run_started_at || null, completed_at: status === "completed" || status === "failed" || status === "cancelled" ? run.updated_at : null };
  if (status === "completed" && run.head_branch) {
    try {
      const pulls = await githubFetch<Pull[]>(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/pulls?state=all&head=${encodeURIComponent(`${owner}:${run.head_branch}`)}&per_page=10`);
      patch.pull_request = pulls[0] ? { number: pulls[0].number, url: pulls[0].html_url, title: pulls[0].title, state: pulls[0].state } : null;
    } catch { /* optional */ }
  }
  return (await updateJob(job.id, userId, patch)) || { ...job, ...patch };
}

export async function POST(request: Request) {
  if (!requestOriginAllowed(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  const token = await getToken();
  if (!token) return Response.json({ error: "Connect GitHub before starting an agent." }, { status: 401 });
  try {
    const me = await getMe(token);
    if (!(await enforceRateLimit(`jobs:${me.login}`, 10, 60_000))) return Response.json({ error: "Too many agent requests. Please wait a minute and try again." }, { status: 429 });
    const body = await request.json();
    const repository = typeof body.repository === "string" ? body.repository.trim() : "";
    const branch = typeof body.branch === "string" ? body.branch.trim() : "";
    const agent = typeof body.agent === "string" ? body.agent.trim() : "";
    const model = typeof body.model === "string" ? body.model.trim() : "auto";
    const task = typeof body.task === "string" ? body.task.trim() : "";
    const output = body.output === "commit" || body.output === "changes" ? body.output : "pull_request";
    if (!/^[^/]+\/[^/]+$/.test(repository)) return Response.json({ error: "Choose a valid GitHub repository." }, { status: 400 });
    if (!branch || branch.length > 255) return Response.json({ error: "Choose a valid branch." }, { status: 400 });
    if (!task || task.length > 12000) return Response.json({ error: "Enter a task between 1 and 12,000 characters." }, { status: 400 });
    const definition = AGENTS.find((a) => a.id === agent);
    if (!definition || !definition.available) return Response.json({ error: "That agent is not enabled yet." }, { status: 400 });
    const [owner, repo] = repository.split("/");
    const repoInfo = await githubFetch<Repo>(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`);
    if (!(repoInfo.permissions?.push === true || repoInfo.permissions?.admin === true || repoInfo.permissions?.maintain === true)) return Response.json({ error: "You do not have permission to modify this repository." }, { status: 403 });
    const jobId = randomUUID();
    try {
      await githubFetch<{ sha: string }>(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${WORKFLOW_PATH}?ref=${encodeURIComponent(repoInfo.default_branch)}`);
    } catch {
      return Response.json({ error: "HexedAI workflow is not installed in this repository. Add .github/workflows/hexed-ai.yml from the HexedAI project before starting an agent." }, { status: 409 });
    }
    const row = { id: jobId, user_id: me.login, repository, branch, agent: definition.id, model, task, output, status: "queued" };
    await createJob(row);
    await githubFetchText(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/workflows/${encodeURIComponent(WORKFLOW_PATH)}/dispatches`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref: branch, inputs: { agent: definition.id, task, branch, job_id: jobId, model, output } }) });
    return Response.json({ job: publicJob(row) }, { status: 202 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to start the GitHub Actions job.";
    return Response.json({ error: message.includes("GitHub API") ? "GitHub rejected the workflow request. Check that Actions are enabled and you have permission to run workflows on this repository." : "Unable to start the agent job. Configure the HexedAI database and GitHub integration, then try again." }, { status: 502 });
  }
}

export async function GET(request: Request) {
  const token = await getToken();
  if (!token) return Response.json({ error: "Connect GitHub before viewing jobs." }, { status: 401 });
  try {
    const me = await getMe(token);
    if (!(await enforceRateLimit(`jobs:${me.login}`, 10, 60_000))) return Response.json({ error: "Too many agent requests. Please wait a minute and try again." }, { status: 429 });
    const url = new URL(request.url);
    const jobId = url.searchParams.get("job_id");
    if (!jobId) {
      const rows = await listJobs(me.login, 50);
      const synced = await Promise.all(rows.map((j) => syncJob(token, j, me.login).catch(() => j)));
      return Response.json({ jobs: synced.map(publicJob) });
    }
    const row = await getJob(jobId, me.login);
    if (!row) return Response.json({ error: "Job not found." }, { status: 404 });
    const synced = await syncJob(token, row, me.login);
    return Response.json({ job: publicJob(synced) });
  } catch {
    return Response.json({ error: "Unable to read job status. Make sure the HexedAI database is configured." }, { status: 502 });
  }
}
