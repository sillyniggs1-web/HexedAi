import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { decryptSession, githubFetch, githubFetchText, sessionCookie } from "@/lib/github";
import { getJob, createJob } from "@/lib/job-store";
import { enforceRateLimit, requestOriginAllowed } from "@/lib/security";
import { AGENTS } from "@/lib/agents";

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  if (!requestOriginAllowed(_request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  const token = decryptSession(cookies().get(sessionCookie.name)?.value || "");
  if (!token) return Response.json({ error: "Connect GitHub before retrying jobs." }, { status: 401 });
  const me = await githubFetch<{ login: string }>(token, "/user");
  if (!(await enforceRateLimit(`job-retry:${me.login}`, 10, 60_000))) return Response.json({ error: "Too many retry requests. Please wait a minute and try again." }, { status: 429 });
  const old = await getJob(params.id, me.login);
  if (!old) return Response.json({ error: "Job was not found." }, { status: 404 });
  const agent = AGENTS.find((a) => a.id === old.agent);
  if (!agent?.available) return Response.json({ error: "This agent is not currently enabled." }, { status: 400 });
  const [owner, repo] = old.repository.split("/");
  const id = randomUUID();
  try {
    await githubFetch(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/.github/workflows/hexed-ai.yml?ref=${encodeURIComponent(old.branch)}`);
    await createJob({ ...old, id, status: "queued", workflow_run_id: null, workflow_id: null, started_at: null, completed_at: null, result: null, error: null, commit: null, pull_request: null });
    await githubFetchText(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/workflows/hexed-ai.yml/dispatches`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref: old.branch, inputs: { agent: old.agent, task: old.task, branch: old.branch, job_id: id, model: old.model, output: old.output } }) });
    return Response.json({ job: { ...old, id, status: "queued" } }, { status: 202 });
  } catch {
    return Response.json({ error: "GitHub rejected the retry request." }, { status: 502 });
  }
}
