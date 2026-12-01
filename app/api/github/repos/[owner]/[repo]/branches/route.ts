import { cookies } from "next/headers";
import { decryptSession, githubFetch, sessionCookie } from "@/lib/github";

type Branch = { name: string; protected: boolean };
export async function GET(_: Request, { params }: { params: { owner: string; repo: string } }) {
  const token = decryptSession(cookies().get(sessionCookie.name)?.value || "");
  if (!token) return Response.json({ error: "GitHub account is not connected." }, { status: 401 });
  const owner = encodeURIComponent(params.owner); const repo = encodeURIComponent(params.repo);
  try {
    const branches = await githubFetch<Branch[]>(token, `/repos/${owner}/${repo}/branches?per_page=100`);
    return Response.json({ branches: branches.map((b) => ({ name: b.name, protected: b.protected })) });
  } catch { return Response.json({ error: "Unable to load repository branches." }, { status: 502 }); }
}
