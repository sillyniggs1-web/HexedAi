import { cookies } from "next/headers";
import { decryptSession, githubFetch, sessionCookie } from "@/lib/github";
import { getJob } from "@/lib/job-store";

type ActionJob = { id: number; name: string; status: string; conclusion: string | null; started_at: string | null; completed_at: string | null };

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const token = decryptSession(cookies().get(sessionCookie.name)?.value || "");
  if (!token) return Response.json({ error: "Connect GitHub before viewing logs." }, { status: 401 });
  const me = await githubFetch<{ login: string }>(token, "/user");
  const job = await getJob(params.id, me.login);
  if (!job) return Response.json({ error: "Job was not found." }, { status: 404 });
  if (!job.workflow_run_id) return Response.json({ lines: ["Waiting for GitHub Actions runner…"] });
  const [owner, repo] = job.repository.split("/");
  try {
    const data = await githubFetch<{ jobs: ActionJob[] }>(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/runs/${job.workflow_run_id}/jobs?per_page=100`);
    const lines: string[] = [];
    for (const action of data.jobs) {
      lines.push(`[${action.status}] ${action.name}${action.conclusion ? ` — ${action.conclusion}` : ""}`);
      try {
        const response = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/jobs/${action.id}/logs`, {
          headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, "X-GitHub-Api-Version": "2022-11-28" },
          cache: "no-store",
        });
        if (response.ok) {
          const text = await response.text();
          const safe = text.split("\\n").filter((line) => !/(API_KEY|TOKEN|SECRET|PASSWORD|PRIVATE_KEY)=/i.test(line)).slice(-400);
          lines.push(...safe);
        }
      } catch { lines.push("Unable to retrieve this step's logs."); }
    }
    return Response.json({ lines: lines.slice(-1200) });
  } catch {
    return Response.json({ error: "Unable to retrieve GitHub Actions logs." }, { status: 502 });
  }
}
