# HexedAI

HexedAI is a Vercel-ready web interface for remote AI coding agents. The current build preserves the Liquid Glass UI and implements the Phase 1 GitHub foundation.

## Phase 1

- Next.js 14 + TypeScript + Tailwind
- GitHub OAuth authentication
- Encrypted, HTTP-only server session cookie
- GitHub repository discovery
- GitHub branch discovery
- Backend-driven FCC agent registry
- Mobile-first repository/task composer
- Existing Liquid Glass UI preserved

Actual FCC execution through GitHub Actions is intentionally deferred to Phase 2.

## Environment

Copy `.env.example` to `.env.local` and configure:

- `GITHUB_CLIENT_ID`
- `GITHUB_CLIENT_SECRET`
- `HEXEDAI_SESSION_SECRET`

Create a GitHub OAuth App with callback URL:

`https://YOUR-DOMAIN/api/auth/github/callback`

For local development:

`http://localhost:3000/api/auth/github/callback`

The OAuth flow requests `read:user repo` so HexedAI can list repositories the authenticated user can access, including private repositories. Do not expose these credentials to the client.

## Run

```bash
npm install
npm run dev
```

Build verification should be run with dependencies installed:

```bash
npm run build
```

## Architecture

```text
Browser
  -> Next.js / Vercel
  -> GitHub API

Phase 2:
  -> workflow_dispatch
  -> GitHub Actions
  -> Free Claude Code
  -> selected coding agent
```


## Phase 2 — GitHub Actions + FCC

Phase 2 connects the existing Liquid Glass UI to a real GitHub Actions workflow. The first verified adapter is Claude Code through Free Claude Code 6.19.65.

Before running an agent, configure these Vercel environment variables:

- `GITHUB_CLIENT_ID`
- `GITHUB_CLIENT_SECRET`
- `HEXEDAI_SESSION_SECRET`

The target repository must have GitHub Actions enabled. On the first job, HexedAI installs `.github/workflows/hexed-ai.yml` on the repository default branch and then dispatches it against the selected base branch.

Configure the AI provider credential as a **GitHub Actions repository secret**. The Phase 2 workflow currently expects `NVIDIA_NIM_API_KEY` and uses FCC's documented NVIDIA NIM model as the default when the UI model is Automatic. Provider keys are never sent as workflow inputs.

The workflow creates an isolated `hexedai/<job-id>` branch, runs the selected task through `fcc-claude`, runs available tests on a best-effort basis, pushes the branch, and creates a Pull Request by default.

Additional FCC agents remain visible in the registry but disabled until their individual adapters are verified in a later phase.

## Phase 3 — Agent Adapter Registry

HexedAI now isolates FCC agent launch details behind `lib/agent-adapters.ts`.
FCC 6.19.65 exposes `fcc-claude`, `fcc-codex`, `fcc-pi`, `fcc-opencode`, `fcc-cline`, `fcc-hermes`, and `fcc-aider` as separate entry points. Claude Code remains the only execution-verified adapter at this phase. The remaining adapters are registered and exposed as `registered` but stay disabled until their native non-interactive task invocation is verified against FCC 6.19.65.

This prevents HexedAI from inventing CLI syntax and accidentally launching an interactive or misconfigured agent in GitHub Actions.

## Phase 4 — Job management

Phase 4 adds durable job records through Vercel Postgres, workflow status synchronization, GitHub Actions log retrieval, cancellation, retry, and job history. Configure the Vercel Postgres connection variables from `.env.example` before using these APIs in production. The database is server-side only; provider credentials and GitHub access tokens are never sent to the browser.

### Phase 4 endpoints

- `GET /api/jobs` — authenticated user's job history
- `POST /api/jobs` — create and dispatch a job
- `GET /api/jobs?job_id=...` — synchronize one job with GitHub Actions
- `GET /api/jobs/:id/logs` — sanitized Actions logs
- `GET /api/jobs/:id/changes` — latest agent branch commit metadata
- `POST /api/jobs/:id/cancel` — cancel the workflow run
- `POST /api/jobs/:id/retry` — create a new job from the previous task


## Phase 5 — Code review

HexedAI retrieves repository comparisons, changed files, inline patches, latest commit information, Pull Request information, and GitHub Actions job/test conclusions through server-side GitHub API routes. The UI renders these in the existing Liquid Glass job detail screen.

## Phase 6 — Production hardening

Production deployments should configure `HEXEDAI_SESSION_SECRET`, `GITHUB_WEBHOOK_SECRET`, and database credentials as server-side environment variables. GitHub Actions provider credentials remain repository Actions secrets. The app rejects cross-origin state-changing API requests, rate-limits agent/retry/cancel operations, sets baseline security headers, verifies GitHub webhook HMAC signatures, and sanitizes user-facing GitHub errors.

For production, install the `.github/workflows/hexed-ai.yml` workflow in each target repository explicitly. HexedAI no longer silently writes workflow code into a repository when a job is started.

For the strongest least-privilege deployment, migrate the OAuth integration to a GitHub App with only the repository and metadata permissions required by the selected features.
