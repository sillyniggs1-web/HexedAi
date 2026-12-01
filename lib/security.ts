import { createHmac, timingSafeEqual } from "node:crypto";
import { sql } from "@vercel/postgres";

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 30;

export function requestOriginAllowed(request: Request) {
  if (request.method === "GET" || request.method === "HEAD" || request.method === "OPTIONS") return true;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const expected = new URL(request.url).origin;
  return origin === expected;
}

export async function enforceRateLimit(key: string, limit = MAX_REQUESTS, windowMs = WINDOW_MS) {
  await sql`CREATE TABLE IF NOT EXISTS hexedai_rate_limits (
    bucket TEXT PRIMARY KEY,
    count INTEGER NOT NULL,
    reset_at TIMESTAMPTZ NOT NULL
  )`;
  const bucket = `${key}:${Math.floor(Date.now() / windowMs)}`;
  const { rows } = await sql<{ count: number }>`
    INSERT INTO hexedai_rate_limits (bucket, count, reset_at)
    VALUES (${bucket}, 1, NOW() + (${windowMs} * INTERVAL '1 millisecond'))
    ON CONFLICT (bucket) DO UPDATE SET count = hexedai_rate_limits.count + 1
    RETURNING count
  `;
  await sql`DELETE FROM hexedai_rate_limits WHERE reset_at < NOW()`;
  return (rows[0]?.count ?? limit + 1) <= limit;
}

export function safeErrorMessage(error: unknown, fallback: string) {
  if (!(error instanceof Error)) return fallback;
  const message = error.message;
  if (/GitHub API \d+/i.test(message)) return fallback;
  return fallback;
}

export function verifyGitHubWebhookSignature(payload: string, signature: string | null) {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret || !signature?.startsWith("sha256=")) return false;
  const expected = `sha256=${createHmac("sha256", secret).update(payload).digest("hex")}`;
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
