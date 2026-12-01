import { cookies } from "next/headers";
import { decryptSession, githubFetch, sessionCookie } from "@/lib/github";
import { getJob } from "@/lib/job-store";

type Compare = {
  ahead_by: number; behind_by: number;
  files?: Array<{ filename: string; status: string; additions: number; deletions: number; changes: number; patch?: string; raw_url?: string; blob_url?: string }>;
};
type Commit = { sha: string; html_url: string; commit: { message: string } };

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const token = decryptSession(cookies().get(sessionCookie.name)?.value || "");
  if (!token) return Response.json({ error: "Connect GitHub before viewing changes." }, { status: 401 });
  const me = await githubFetch<{ login: string }>(token, "/user");
  const job = await getJob(params.id, me.login);
  if (!job) return Response.json({ error: "Job was not found." }, { status: 404 });
  const [owner, repo] = job.repository.split("/");
  const base = job.branch;
  const head = `hexedai/${job.id}`;
  try {
    const compare = await githubFetch<Compare>(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/compare/${encodeURIComponent(base)}...${encodeURIComponent(head)}`);
    const commits = await githubFetch<Commit[]>(token, `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?sha=${encodeURIComponent(head)}&per_page=10`);
    const latest = commits[0];
    return Response.json({
      base, head, aheadBy: compare.ahead_by, behindBy: compare.behind_by,
      files: (compare.files || []).map((file) => ({ ...file, patch: file.patch || null })),
      totalAdditions: (compare.files || []).reduce((n, f) => n + f.additions, 0),
      totalDeletions: (compare.files || []).reduce((n, f) => n + f.deletions, 0),
      totalChanges: (compare.files || []).reduce((n, f) => n + f.changes, 0),
      commit: latest ? { sha: latest.sha, url: latest.html_url, message: latest.commit.message } : null,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("GitHub API 404")) return Response.json({ error: "No HexedAI changes are available for this job yet." }, { status: 404 });
    return Response.json({ error: "Unable to retrieve the repository changes." }, { status: 502 });
  }
}
