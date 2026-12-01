import { verifyGitHubWebhookSignature } from "@/lib/security";
import { getJobById, updateJob } from "@/lib/job-store";
import { githubFetch } from "@/lib/github";

export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifyGitHubWebhookSignature(raw, request.headers.get("x-hub-signature-256"))) {
    return Response.json({ error: "Invalid webhook signature." }, { status: 401 });
  }
  let payload: any;
  try { payload = JSON.parse(raw); } catch { return Response.json({ error: "Invalid webhook payload." }, { status: 400 }); }
  const event = request.headers.get("x-github-event") || "";
  if (event !== "workflow_run") return Response.json({ ok: true, ignored: true });
  const run = payload.workflow_run;
  const jobId = typeof run?.name === "string" && run.name.startsWith("HexedAI ") ? run.name.slice(7) : "";
  if (!jobId) return Response.json({ ok: true, ignored: true });
  const token = process.env.GITHUB_WEBHOOK_READ_TOKEN;
  if (!token) return Response.json({ error: "Webhook read token is not configured." }, { status: 503 });
  const job = await getJobById(jobId);
  // Ownership is verified by matching the repository and workflow run before updating.
  if (!job || job.repository !== payload.repository?.full_name) return Response.json({ ok: true, ignored: true });
  const status = run.status === "completed" ? (run.conclusion === "success" ? "completed" : run.conclusion === "cancelled" ? "cancelled" : "failed") : run.status === "queued" ? "queued" : "running";
  const patch: any = { status, workflow_run_id: run.id, workflow_id: ".github/workflows/hexed-ai.yml", url: run.html_url, result: run.conclusion || null, started_at: run.run_started_at || null, completed_at: status === "completed" || status === "failed" || status === "cancelled" ? run.updated_at : null };
  if (status === "completed" && run.head_branch) {
    try {
      const [owner, repo] = job.repository.split("/");
      const pulls = await githubFetch<any[]>(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/pulls?state=all&head=${encodeURIComponent(`${owner}:${run.head_branch}`)}&per_page=10`);
      patch.pull_request = pulls[0] ? { number: pulls[0].number, url: pulls[0].html_url, title: pulls[0].title, state: pulls[0].state } : null;
    } catch { /* webhook acknowledgement remains successful */ }
  }
  await updateJob(job.id, job.user_id, patch);
  return Response.json({ ok: true });
}
