import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { encryptSession, sessionCookie, stateCookie, verifyOAuthState } from "@/lib/github";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const savedState = cookies().get(stateCookie.name)?.value;
  const redirect = new URL("/", request.url);
  if (!code || !state || !savedState || state !== savedState || !verifyOAuthState(savedState)) {
    redirect.searchParams.set("github_error", "Invalid OAuth state. Please try again.");
    return NextResponse.redirect(redirect);
  }

  try {
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code, redirect_uri: new URL("/api/auth/github/callback", request.url).toString() }),
      cache: "no-store",
    });
    const token = await tokenResponse.json() as { access_token?: string; error?: string };
    if (!tokenResponse.ok || !token.access_token) throw new Error(token.error || "GitHub did not return an access token");

    const response = NextResponse.redirect(redirect);
    response.cookies.set(sessionCookie.name, encryptSession(token.access_token), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: sessionCookie.maxAge, path: "/" });
    response.cookies.set(stateCookie.name, "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 0, path: "/" });
    return response;
  } catch (error) {
    redirect.searchParams.set("github_error", error instanceof Error ? error.message.slice(0, 180) : "GitHub authentication failed.");
    return NextResponse.redirect(redirect);
  }
}
