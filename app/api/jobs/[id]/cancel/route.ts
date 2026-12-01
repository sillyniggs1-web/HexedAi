import { cookies } from "next/headers";
import { decryptSession, githubFetchText, sessionCookie } from "@/lib/github";
import { getJob, updateJob } from "@/lib/job-store";
import { enforceRateLimit, requestOriginAllowed } from "@/lib/security";

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  if (!requestOriginAllowed(_request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  const token = decryptSession(cookies().get(sessionCookie.name)?.value || "");
  if (!token) return Response.json({ error: "Connect GitHub before managing jobs." }, { status: 401 });
  const user = await fetch("https://api.github.com/user", { headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" } });
  if (!user.ok) return Response.json({ error: "Unable to verify GitHub account." }, { status: 401 });
  const me = await user.json() as { login: string };
  if (!(await enforceRateLimit(`job-cancel:${me.login}`, 20, 60_000))) return Response.json({ error: "Too many requests. Please wait a minute and try again." }, { status: 429 });
  const job = await getJob(params.id, me.login);
  if (!job || !job.workflow_run_id) return Response.json({ error: "Job was not found or has not started yet." }, { status: 404 });
  const [owner, repo] = job.repository.split("/");
  try {
    await githubFetchText(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/runs/${job.workflow_run_id}/cancel`, { method: "POST" });
    await updateJob(job.id, me.login, { status: "cancelled", completed_at: new Date().toISOString(), result: "cancelled" });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "GitHub could not cancel this workflow run." }, { status: 502 });
  }
}
