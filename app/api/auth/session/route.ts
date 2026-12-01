import { cookies } from "next/headers";
import { decryptSession, sessionCookie, githubFetch } from "@/lib/github";

type User = { login: string; avatar_url: string; html_url: string; name: string | null };
export async function GET() {
  const value = cookies().get(sessionCookie.name)?.value;
  const token = value ? decryptSession(value) : null;
  if (!token) return Response.json({ authenticated: false });
  try {
    const user = await githubFetch<User>(token, "/user");
    return Response.json({ authenticated: true, user: { login: user.login, avatar_url: user.avatar_url, html_url: user.html_url, name: user.name } });
  } catch {
    return Response.json({ authenticated: false });
  }
}
