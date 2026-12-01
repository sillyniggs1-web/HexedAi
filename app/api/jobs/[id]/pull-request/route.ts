import { cookies } from "next/headers";
import { decryptSession, githubFetch, sessionCookie } from "@/lib/github";
import { getJob } from "@/lib/job-store";

type Pull = { number: number; html_url: string; title: string; state: string; draft: boolean; merged_at: string | null; head: { ref: string }; base: { ref: string } };
type ActionJob = { name: string; status: string; conclusion: string | null; html_url?: string };
type Commit = { sha: string; html_url: string; commit: { message: string } };

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const token = decryptSession(cookies().get(sessionCookie.name)?.value || "");
  if (!token) return Response.json({ error: "Connect GitHub before reviewing results." }, { status: 401 });
  const me = await githubFetch<{ login: string }>(token, "/user");
  const job = await getJob(params.id, me.login);
  if (!job) return Response.json({ error: "Job was not found." }, { status: 404 });
  const [owner, repo] = job.repository.split("/");
  try {
    const pulls = await githubFetch<Pull[]>(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/pulls?state=all&head=${encodeURIComponent(`${owner}:hexedai/${job.id}`)}&per_page=10`);
    const pr = pulls[0];
    let commit: { sha: string; url: string; message: string } | null = null;
    try {
      const commits = await githubFetch<Commit[]>(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?sha=${encodeURIComponent(`hexedai/${job.id}`)}&per_page=1`);
      if (commits[0]) commit = { sha: commits[0].sha, url: commits[0].html_url, message: commits[0].commit.message };
    } catch {}
    let jobs: ActionJob[] = [];
    if (job.workflow_run_id) {
      const data = await githubFetch<{ jobs: ActionJob[] }>(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/runs/${job.workflow_run_id}/jobs?per_page=100`);
      jobs = data.jobs;
    }
    const failed = jobs.some((j) => j.conclusion === "failure" || j.conclusion === "cancelled");
    const running = jobs.some((j) => j.status !== "completed");
    return Response.json({
      pullRequest: pr ? { number: pr.number, url: pr.html_url, title: pr.title, state: pr.state, draft: pr.draft, merged: !!pr.merged_at, head: pr.head.ref, base: pr.base.ref } : null,
      commit,
      tests: { status: running ? "running" : failed ? "failed" : jobs.length ? "passed" : "not_available", conclusion: running ? null : failed ? "failure" : jobs.length ? "success" : null, jobs },
    });
  } catch {
    return Response.json({ error: "Unable to retrieve GitHub review information." }, { status: 502 });
  }
}
