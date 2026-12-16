# Architecture

Syntaxia is a pnpm monorepo with three deployable workspaces:

| Workspace | Role |
|-----------|------|
| `apps/web` | Next.js App Router frontend (default port `3000`) |
| `apps/api` | Hono HTTP API (default port `3001`) |
| `services/worker` | BullMQ consumer that executes code in Docker sandboxes |
| `packages/db` | Prisma schema, generated client and seed script |
| `packages/execution-contracts` | Shared execution limits and ephemeral run-state contract |
| `packages/observability` | JSON logger, trace ids and in-memory Prometheus metrics |

PostgreSQL stores users, challenges and submissions. Redis backs the BullMQ
queue, rate limiting and the ephemeral "Run Code" state. User code never runs
inside the API process: every execution happens in a disposable Docker
container managed by the worker.

```
Browser ──HTTP──▶ Web (Next.js) ──HTTP──▶ API (Hono) ──SQL──▶ PostgreSQL
                                             │
                                             ├── BullMQ ──▶ Redis
                                             │                 ▲
                                             ▼                 │
                                        Worker ──dockerode──▶ Docker sandbox
                                             │                 │
                                             └──results────────┘
```

The frontend is at Phase 7: landing, responsive app shell, authentication UI,
challenge catalog, detail view, Monaco editor with Run/Submit, and the
submission history with per-test result views and detail timeline. The browser
calls relative `/api/*` paths and Next.js proxies them to the API, so the
HttpOnly refresh cookie stays same-origin. The access token is kept in memory
and restored with the refresh cookie on reload.

## Main flows

### 1. Submission (persisted)

1. `POST /api/submissions` validates the JWT, the challenge and the language,
   creates a `Submission` with status `QUEUED`, then enqueues an
   `execute-code` job.
2. The worker marks it `RUNNING`, loads the challenge, language and **all** test
   cases, and resolves the execution limits.
3. Each test case runs sequentially in a fresh sandbox. Execution stops at the
   first failure.
4. The worker atomically updates `Submission.status` and upserts the `Execution`
   row with per-test results.

The client polls `GET /api/submissions/:id` until the status is final. Private
test-case payloads are redacted for non-admin users.

### 2. Run Code (ephemeral)

1. `POST /api/executions` validates the same inputs and requires at least one
   public test case. It stores `{status: QUEUED}` in Redis under
   `execution:run:<runId>` (TTL 5 minutes) and enqueues a `run-code` job.
2. The worker loads **only public** test cases, executes them with the same
   sandbox and limits, and writes `RUNNING` / `FINISHED` plus results back to
   Redis.
3. No `Submission` or `Execution` row is created: runs do not count for history,
   ranking or XP.
4. The client polls `GET /api/executions/:runId`. The owner or an admin can read
   the run; missing/expired runs return `404`.

### 3. Authentication

- Access token: JWT HS256, 15 minutes, sent as `Authorization: Bearer <token>`.
- Refresh token: 7 days, opaque JWT stored as an indexed SHA-256 hash,
  delivered in an HttpOnly `SameSite=Strict` cookie scoped to
  `/api/auth/refresh`.
- Every refresh rotates the token and revokes the stored row. Reusing a revoked
  token revokes all sessions for that user.
- Token types are enforced: a refresh token is rejected when sent as a bearer
  access token.
- `JWT_SECRET` is mandatory. The API fails fast at startup if it is missing, and
  refuses secrets shorter than 32 characters when `NODE_ENV=production`.
- Login compares against a dummy bcrypt hash when the account does not exist, so
  response time does not reveal registered emails.

### Local single-user mode

For personal use, `SINGLE_USER_MODE=true` makes the API attach a fixed local
user (`SINGLE_USER_EMAIL`) to every request without tokens and bind to
`127.0.0.1`. `GET /api/auth/mode` lets the web skip the login screen, rate
limiting is disabled and `LOG_FORMAT=pretty` produces readable logs. The API
refuses to start with this mode when `NODE_ENV=production`. See
[local-mode.md](local-mode.md).

### Profile, progression and i18n (1.1.0)

`GET /api/profile` returns the local user's profile (name, avatar, `locale`,
onboarding flag), per-language self-declared levels, submission statistics and
derived EXP/level. `PATCH /api/profile` and `PUT /api/profile/skills` update
them (Zod-validated).

Progression is derived from `PASSED` submissions — there is no progress table.
Challenges run in a fixed sequence per planet (language): zones
(`VERY_EASY`→`EXPERT`) in order, `Challenge.order` within each zone. A
challenge unlocks when its predecessor is completed; a planet unlocks when
the previous active planet's `VERY_EASY` zone is fully completed (active
order: Python → JavaScript → TypeScript). `GET /api/challenges` attaches
`completed`/`unlocked` when a user is present, and `POST /api/submissions`
returns `403` for locked challenges (Run Code stays allowed). The first
passing submission per challenge grants EXP by zone (10/20/40/70/120/200);
repeats grant 0.

The web UI is available in English and Spanish via typed dictionaries
(`apps/web/src/messages`) with a `LocaleProvider` — no locale-prefixed routes;
the preference is stored on the profile. Galaxy names (universes, planets,
zones) are canonical English constants outside the dictionaries. Challenge
statements remain in English.

## Frontend

`apps/web` uses the Next.js App Router with strict TypeScript, React Server
Components and Tailwind CSS 4. It is built with Turbopack and linted by the same
root Biome configuration as the backend (no ESLint).

Current scope is the landing, the responsive app shell, the
authentication UI, the galaxy (universes → planets → zones) challenge catalog
and detail, the Monaco editor with Run/Submit, the submission history and
detail views, the local profile, and EN/ES UI strings. Route groups are
`(auth)` for login/register and `(app)` for the protected challenges,
planets, submissions and profile routes. `/api/*` is rewritten to the API so the
refresh cookie remains same-origin.

### Web authentication

1. `POST /api/auth/register` or `POST /api/auth/login` returns a short-lived
   access token and sets the rotating `refreshToken` cookie (`HttpOnly`,
   `SameSite=Strict`, path `/api/auth/refresh`).
2. The access token lives only in memory; the user object is cached in
   `localStorage` for display, never for authorization.
3. On reload, `AuthProvider` calls `/api/auth/refresh`; the cookie is sent to the
   same origin through the Next.js proxy and the session is restored.
4. Concurrent refreshes share one request, and an API response with
   `TOKEN_EXPIRED` triggers one refresh and a retry.
5. `ProtectedShell` redirects guests to `/login`; logout revokes the session and
   clears the cookie.

### Web execution

1. `Run Code` sends `{ challengeId, languageId, code }` to
   `POST /api/executions`; the API enqueues an ephemeral run and returns a
   `runId`.
2. The editor polls `GET /api/executions/:runId` until the run is `FINISHED`,
   then renders the public per-test results. Nothing is persisted.
3. `Submit` sends the same payload to `POST /api/submissions`; the API creates a
   submission and enqueues the grading job. The editor polls
   `GET /api/submissions/:id` every two seconds until the status is final and
   renders the persisted per-test results, with a link to the full detail.
4. Monaco is loaded client-side with `next/dynamic` (`ssr: false`) and local
   assets from `/monaco/vs`, copied from `monaco-editor` on dev/build.

### Web submission history

1. `/submissions` calls `GET /api/submissions?limit=&offset=&status=&challengeId=`
   and renders the current user's submissions with status, challenge, language,
   test counters, duration, filters and pagination.
2. `/submissions/:id` calls `GET /api/submissions/:id` and shows the result
   summary, expandable per-test details, the submitted code and a timeline.
   While the status is `QUEUED` or `RUNNING`, the hook refreshes the record
   until it becomes final (capped at three minutes).
3. Failed public tests expand to input, expected output, actual output and a
   line diff. The API attaches the input of public test cases to the stored
   result; hidden test cases arrive redacted (`hidden: true`) with only the
   pass/fail flag, duration and error, never their input or output.
4. Ephemeral `Run Code` results stay in memory and never appear in this
   history.

Environment variables (`apps/web/.env.example`):

| Variable | Purpose |
|----------|---------|
| `API_URL` | Server-side API origin used by the Next.js rewrite (`http://localhost:3001`) |
| `NEXT_PUBLIC_API_URL` | Backend base URL for direct browser calls when needed |
| `NEXT_PUBLIC_WS_URL` | Reserved for future real-time transports |

`pnpm dev` starts the web app on `:3000`, the API on `:3001` and the worker.

## Languages

| Language | Image |
|----------|-------|
| Python | `python:3.11-slim` |
| JavaScript | `node:18-alpine` |
| TypeScript | `syntaxia/typescript-runner` (local image with `tsx`) |
| C++ | `gcc:11` |
| Java | `eclipse-temurin:21-jdk` |

TypeScript uses a local image so the sandbox can stay offline. Build it once:

```bash
docker build -f docker/typescript.Dockerfile -t syntaxia/typescript-runner docker/
```

`tsx` transpiles without type-checking: syntax errors surface as runtime
failures, while type errors are not rejected before execution.

## Execution limits

Limits are resolved as **challenge override > language default > global
default**, then clamped to safe ranges:

| Limit | Global default | Range |
|-------|----------------|-------|
| Time | 5000 ms | 100–60000 ms |
| Memory | 256 MB | 32–2048 MB |
| Output | 1 MB per stream | 1 KB–10 MB |

Language defaults can differ (for example Java uses 512 MB for the JVM).

The contract lives in `packages/execution-contracts` and is shared by the API
and the worker, so both resolve limits identically.

## Performance

The `0.9.0` work measured the critical routes against a local PostgreSQL 16 +
Redis 7 stack with 5,000 submissions and real HTTP requests (24–200 samples per
route). The accepted budget is p95 and excludes the sandbox execution itself:

| Route | Budget (p95) | Measured (p95) |
|-------|--------------|----------------|
| `POST /api/auth/login` | 250 ms | 66 ms |
| `POST /api/auth/refresh` | 100 ms | 17 ms |
| `GET /api/challenges` | 100 ms | 8 ms |
| `GET /api/submissions` (limit 20) | 150 ms | 11 ms |
| `GET /api/submissions?status=…` | 150 ms | 11 ms |
| `GET /api/submissions/:id` | 150 ms | 8 ms |
| `POST /api/submissions` | 200 ms | 12 ms |
| `POST /api/executions` | 200 ms | 13 ms |

Changes backed by those measurements:

- Indexes on `Submission(userId, createdAt)`, `(userId, status, createdAt)` and
  `(userId, challengeId, createdAt)`, plus `TestCase(challengeId)`. The history
  query went from a sequential scan + sort (15.5 ms in `EXPLAIN ANALYZE`) to an
  index scan (0.2 ms).
- Refresh tokens are looked up by an indexed SHA-256 hash instead of scanning
  every token with bcrypt. This is also a correctness fix: bcrypt only reads the
  first 72 bytes, which are identical across a user's refresh tokens, so the old
  comparison matched the wrong row and broke replay detection.
- The worker caches successful image checks (`docker inspect` ≈ 32 ms each) and
  can pre-pull images at startup with `SANDBOX_WARMUP`.
- `WORKER_CONCURRENCY` (default 1, max 16) controls how many jobs one worker
  processes in parallel; scale horizontally by adding worker processes.
- Run Code jobs use BullMQ priority 1 and grading priority 2, so interactive
  runs go first.

Deliberately not changed: the challenge list and the submission history are fast
enough without a Redis cache, and reusing one container across test cases was
rejected because it would leak state between tests (it needs an ADR and
adversarial coverage). The submission count is O(n) per page; at large volumes,
switch to keyset pagination or cached counters.

## Sandbox isolation

Each run gets a dedicated container with:

- `NetworkMode: none` (no network or DNS)
- non-root user `65534:65534`
- all capabilities dropped and `no-new-privileges`
- 1 CPU and `PidsLimit: 64`
- `MemorySwap` equal to the memory limit (no swap headroom)
- `/tmp` (64 MB) and `/var/tmp` (16 MB) mounted as tmpfs, so the world-writable
  paths cannot fill the host disk
- a 10-second compilation timeout and a configurable run timeout
- output capped per stream; exceeding the cap fails the test
- manual `stop` + `remove` in a `finally` block

Source files and stdin are written through the exec stdin (`cat > /tmp/file`),
so user code never reaches a shell as an argument. `putArchive` is not used
because it extracts into the container rootfs, which the `/tmp` tmpfs hides.

### Adversarial verification

The worker suite runs the real sandbox for output flooding, timeouts, host
filesystem access, network isolation, `setuid(0)`, the `/tmp` size cap and a
fork bomb. A manual runner covers the riskier cases (memory exhaustion,
privilege escalation and compile-time abuse):

```bash
ALLOW_ADVERSARIAL_SANDBOX=1 pnpm --filter @syntaxia/worker test:adversarial
# Optional: CPP_IMAGE=<local g++ image> (defaults to gcc:11; C++ cases skip if missing)
```

Observed results: fork bomb → `TIME_LIMIT_EXCEEDED` after hitting `PidsLimit`;
memory exhaustion → OOM kill (exit 137) → `MEMORY_LIMIT_EXCEEDED`; `setuid(0)` →
`PermissionError`; a host-only file → `FileNotFoundError`; TCP and DNS →
unreachable; a host-only `#include` → compilation error; an expensive but valid
compile → cut at the 10-second compile timeout. The container is always stopped
and removed, and the host stays stable.

## Observability

Logs are JSON on stdout/stderr with `time`, `level`, `service`, `msg` and
context fields. The API accepts or generates `x-trace-id`, returns it in the
response and includes it in queued jobs; the worker logs the same id for the
job, test runner and sandbox.

```json
{"time":"...","level":"info","service":"api","traceId":"...","method":"POST","path":"/api/submissions","status":201,"durationMs":20,"msg":"request"}
```

Metrics use Prometheus text format:

- API `GET /metrics`: HTTP requests and duration, submissions/runs created, API
  and client errors, queue gauges.
- Worker `GET /metrics` on `WORKER_METRICS_PORT` (default `9464`): jobs
  processed/duration/wait, sandbox duration, worker errors, queue gauges.
- Worker `GET /health`.

Client errors are reported to `POST /api/telemetry/errors` and logged with the
client message and stack. Logs never include user code, tokens or cookies.

Suggested alert thresholds for the production runbook: queue waiting > 100 for
5 minutes, job wait p95 > 30 s, API 5xx rate > 5%, worker job failures > 1%
over 15 minutes.

Metrics are per process and reset on restart; scrape them from Prometheus or an
equivalent system. Set `METRICS_TOKEN` so both metrics endpoints require
`Authorization: Bearer <token>`; without it they stay open for local
development.

## API overview

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/` | No | Health check |
| `GET` | `/api/auth/mode` | No | Local mode hint for the web (`singleUser`, `user`) |
| `POST` | `/api/auth/register` | No | Create account + token pair |
| `POST` | `/api/auth/login` | No | Authenticate + token pair |
| `POST` | `/api/auth/refresh` | Cookie/body | Rotate refresh token |
| `POST` | `/api/auth/logout` | Bearer | Revoke all refresh tokens |
| `GET` | `/api/profile` | Bearer/local | Profile, skills, stats and derived EXP/level |
| `PATCH` | `/api/profile` | Bearer/local | Update name, avatar or locale |
| `PUT` | `/api/profile/skills` | Bearer/local | Replace per-language self-declared levels |
| `GET` | `/api/challenges` | Optional | List challenges (with progress flags when signed in) |
| `GET` | `/api/challenges/:id` | No | Challenge detail (public tests only) |
| `POST` | `/api/submissions` | Bearer | Submit code for grading |
| `GET` | `/api/submissions` | Bearer | Current user's history (filters: `status`, `challengeId`) |
| `GET` | `/api/submissions/:id` | Bearer | Submission detail + test results |
| `POST` | `/api/executions` | Bearer | Run code against public tests |
| `GET` | `/api/executions/:runId` | Bearer | Poll an ephemeral run |
| `GET` | `/metrics` | Token | Prometheus metrics (`METRICS_TOKEN`) |
| `POST` | `/api/telemetry/errors` | No | Client error report (20 / min) |

All responses use `{ success: true, data }` or
`{ success: false, error, details? }`.

Rate limiting uses Redis and returns `429` with `Retry-After` headers. It is
disabled when `SINGLE_USER_MODE` is enabled or `RATE_LIMIT_DISABLED=1`:

| Scope | Limit |
|-------|-------|
| Global | 100 req/min per IP |
| Register | 5 / 15 min |
| Login | 10 / 15 min |
| Refresh | 5 / 15 min |
| Submit (`POST /api/submissions`) | 30 / min |
| History / detail (`GET /api/submissions*`) | Global bucket (100 / min) |
| Run Code | 30 / min per user (shared bucket with submissions) |
| Client errors | 20 / min per IP |

## Data model

| Table | Purpose |
|-------|---------|
| `User` | Account, bcrypt password, role (`USER`/`ADMIN`) |
| `RefreshToken` | Hashed rotating refresh tokens |
| `Language` | Runtime name, Docker image, default limits |
| `Challenge` | Statement, starter code, language, optional limit overrides |
| `TestCase` | Input/expected output, `isPublic` flag |
| `Submission` | Persisted code submission and final status |
| `Execution` | 1:1 with a submission: counters and per-test JSON results |

The schema is versioned with Prisma migrations; see "Database scripts" for the
local, CI and production flow.

## Operations

Deployment, environment variables, health checks, scaling, backups, rollback and
incident playbooks live in [runbook.md](runbook.md).

### Environment

Copy `.env.example` to `.env` and set at least `DATABASE_URL`, `REDIS_URL` and
`JWT_SECRET`. Generate a production secret with:

```bash
openssl rand -base64 64
```

`PORT` is optional (default `3001`). `LOG_LEVEL` (default `info`) and
`WORKER_METRICS_PORT` (default `9464`) are optional. `METRICS_TOKEN` protects
both metrics endpoints and `CORS_ORIGIN` (comma-separated) restricts browser
origins; set both in staging and production. Injected environment variables
always win over `.env`, so production deployments can ignore the file.

For local single-user mode, `.env.example` sets `SINGLE_USER_MODE=true`,
`RATE_LIMIT_DISABLED=1`, `API_HOST=127.0.0.1`, `LOG_FORMAT=pretty`,
`WORKER_CONCURRENCY=1` and `SANDBOX_WARMUP=1`; see
[local-mode.md](local-mode.md).

### Local infrastructure

```bash
pnpm dev:infra      # PostgreSQL :5433 + Redis :6379
pnpm db:migrate:deploy  # apply migrations
pnpm db:seed        # languages + challenges (idempotent)
pnpm dev            # API + worker in watch mode
```

### Database scripts

The `packages/db` scripts load the repository root `.env` themselves, so they
work from a clean clone without a per-package env file or symlink. The schema is
managed with versioned Prisma migrations under `packages/db/prisma/migrations`:

```bash
pnpm db:migrate:deploy   # apply pending migrations (CI, fresh clones, production)
pnpm db:migrate          # create a migration during development (prisma migrate dev)
pnpm db:migrate:status   # show applied and pending migrations
pnpm db:baseline         # mark the initial migration as applied on a legacy db-push DB
pnpm db:seed             # languages + challenges (idempotent)
```

`pnpm db:push` remains available only for throwaway local databases; do not use
it on shared or production environments because it bypasses the migration
history.

Prisma does not generate down migrations. Roll back by restoring a backup or by
shipping a forward fix; for destructive changes use an expand/contract sequence
(add the new column/table, backfill, switch the code, then drop in a later
migration).

### Refresh-token cleanup

Expired rows are safe to delete. The worker schedules a BullMQ maintenance job
every 24 hours (configurable with `REFRESH_TOKEN_CLEANUP_INTERVAL_MS`, minimum
60 s) and runs it once on startup. It deletes only rows whose `expiresAt` is in
the past. Revoked-but-unexpired rows are intentionally kept so replaying an old
token can still be detected. The shared implementation lives in `packages/db`
and the API re-exports it as `cleanupRefreshTokens()`.

### Scaling

The API is stateless apart from Redis and PostgreSQL, so it can be replicated.
Workers can also be scaled horizontally: BullMQ distributes jobs, and each
execution gets its own container. Size the host for the number of concurrent
sandboxes (each uses at most the configured CPU and memory limits).

## Security notes

- Never execute user code outside the sandbox.
- Keep `JWT_SECRET` out of source control; rotate it to invalidate all sessions.
- Set `METRICS_TOKEN` and `CORS_ORIGIN` in production; both are optional in
  local development.
- Use a shared Redis instance in production so rate limits span API replicas.
- Put the API behind TLS; the refresh cookie becomes `Secure` when
  `NODE_ENV=production`.
- The API sends security headers (`nosniff`, `SAMEORIGIN`, HSTS, referrer and
  permissions policies) and caps request bodies at 1 MB; code payloads are
  capped at 100 KB.
- The sandbox blocks network access and caps disk writes, but it is not a
  complete adversarial hardening boundary yet; see `docs/security.md` and the
  security roadmap before exposing execution to untrusted internet traffic at
  scale.
