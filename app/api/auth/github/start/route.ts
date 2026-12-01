import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createOAuthState, stateCookie } from "@/lib/github";

export async function GET(request: Request) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId || !process.env.HEXEDAI_SESSION_SECRET) {
    return NextResponse.json({ error: "GitHub authentication is not configured." }, { status: 503 });
  }
  const state = createOAuthState();
  cookies().set(stateCookie.name, state, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: stateCookie.maxAge, path: "/" });
  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", new URL("/api/auth/github/callback", request.url).toString());
  url.searchParams.set("scope", "read:user repo");
  url.searchParams.set("state", state);
  return NextResponse.redirect(url);
}
