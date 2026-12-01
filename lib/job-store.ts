import { sql } from "@vercel/postgres";

export type StoredJob = {
  id: string; user_id: string; repository: string; branch: string; agent: string; model: string;
  task: string; output: string; status: string; created_at: string; started_at?: string | null;
  completed_at?: string | null; workflow_id?: string | null; workflow_run_id?: number | null;
  result?: string | null; error?: string | null; commit?: string | null;
  pull_request?: { number: number; url: string; title: string; state: string } | null;
};

let ready = false;
async function ensureTable() {
  if (ready) return;
  await sql`CREATE TABLE IF NOT EXISTS hexedai_jobs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    repository TEXT NOT NULL,
    branch TEXT NOT NULL,
    agent TEXT NOT NULL,
    model TEXT NOT NULL,
    task TEXT NOT NULL,
    output TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    workflow_id TEXT,
    workflow_run_id BIGINT,
    url TEXT,
    result TEXT,
    error TEXT,
    commit TEXT,
    pull_request JSONB
  )`;
  await sql`CREATE INDEX IF NOT EXISTS hexedai_jobs_user_created_idx ON hexedai_jobs(user_id, created_at DESC)`;
  ready = true;
}

export async function createJob(job: Omit<StoredJob, "created_at">) {
  await ensureTable();
  await sql`INSERT INTO hexedai_jobs (id,user_id,repository,branch,agent,model,task,output,status,workflow_id,workflow_run_id,url,result,error,commit,pull_request)
    VALUES (${job.id},${job.user_id},${job.repository},${job.branch},${job.agent},${job.model},${job.task},${job.output},${job.status},${job.workflow_id ?? null},${job.workflow_run_id ?? null},${job.url ?? null},${job.result ?? null},${job.error ?? null},${job.commit ?? null},${job.pull_request ? JSON.stringify(job.pull_request) : null})`;
}

export async function getJob(id: string, userId: string) {
  await ensureTable();
  const { rows } = await sql<StoredJob>`SELECT * FROM hexedai_jobs WHERE id=${id} AND user_id=${userId} LIMIT 1`;
  return rows[0] ?? null;
}

export async function getJobById(id: string) {
  await ensureTable();
  const { rows } = await sql<StoredJob>`SELECT * FROM hexedai_jobs WHERE id=${id} LIMIT 1`;
  return rows[0] ?? null;
}

export async function listJobs(userId: string, limit = 50) {
  await ensureTable();
  const { rows } = await sql<StoredJob>`SELECT * FROM hexedai_jobs WHERE user_id=${userId} ORDER BY created_at DESC LIMIT ${limit}`;
  return rows;
}

export async function updateJob(id: string, userId: string, patch: Partial<StoredJob>) {
  await ensureTable();
  const current = await getJob(id, userId);
  if (!current) return null;
  const next = { ...current, ...patch };
  await sql`UPDATE hexedai_jobs SET status=${next.status},started_at=${next.started_at ?? null},completed_at=${next.completed_at ?? null},workflow_id=${next.workflow_id ?? null},workflow_run_id=${next.workflow_run_id ?? null},url=${next.url ?? null},result=${next.result ?? null},error=${next.error ?? null},commit=${next.commit ?? null},pull_request=${next.pull_request ? JSON.stringify(next.pull_request) : null} WHERE id=${id} AND user_id=${userId}`;
  return next;
}
