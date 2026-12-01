import { cookies } from "next/headers";
import { decryptSession, githubFetch, sessionCookie } from "@/lib/github";

type Repo = { id: number; full_name: string; name: string; owner: { login: string }; default_branch: string; private: boolean; html_url: string; description: string | null };
export async function GET() {
  const token = decryptSession(cookies().get(sessionCookie.name)?.value || "");
  if (!token) return Response.json({ error: "GitHub account is not connected." }, { status: 401 });
  try {
    const repos = await githubFetch<Repo[]>(token, "/user/repos?per_page=100&sort=updated&affiliation=owner,collaborator,organization_member");
    return Response.json({ repositories: repos.map((r) => ({ id: r.id, full_name: r.full_name, name: r.name, owner: r.owner.login, defaultBranch: r.default_branch, private: r.private, url: r.html_url, description: r.description })) });
  } catch { return Response.json({ error: "Unable to load your GitHub repositories." }, { status: 502 }); }
}
