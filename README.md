# Syntaxia

**Current version**: `0.9.0` — production-ready: observability, security audit and performance hardening.

AI-powered coding practice platform and online judge. Solve challenges in the
browser, run code against public tests, and submit solutions for grading in an
isolated Docker sandbox.

## Features

- Coding challenges with an integrated online judge
- TypeScript, JavaScript, Python, C++ and Java execution in the sandbox
- Secure code execution sandbox (Docker, no network, resource limits)
- "Run Code" against public test cases without polluting submission history
- JWT authentication with rotating refresh tokens
- Responsive app shell with protected routes and session refresh
- Challenge catalog, detail view and Monaco editor
- Run Code against public tests and submit for full grading
- Submission history with per-test results, filters and detail timeline
- Versioned Prisma migrations and scheduled refresh-token cleanup
- Structured JSON logs, trace ids and Prometheus metrics
- Security hardening: token-type enforcement, security headers, metrics auth and sandbox disk caps
- Indexed submission history and priority queue for interactive Run Code
- Seed data for languages and challenges (idempotent)

## Tech stack

- **Monorepo**: pnpm workspaces
- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- **API**: Node.js, TypeScript, Hono, Zod, Prisma
- **Database**: PostgreSQL 16
- **Queue / cache**: Redis 7 + BullMQ 6
- **Execution**: Docker sandbox via dockerode
- **Tooling**: Biome (lint + format), TypeScript, GitHub Actions

## Requirements

- Node.js >= 20.12
- pnpm >= 10
- Docker (for PostgreSQL, Redis and the execution sandbox)

## Quick start

```bash
# 1. Install dependencies
pnpm install

# 2. Build the TypeScript sandbox image (required for TypeScript challenges)
docker build -f docker/typescript.Dockerfile -t syntaxia/typescript-runner docker/

# 3. Configure the environment
cp .env.example .env
cp apps/web/.env.example apps/web/.env.local
# Edit .env and set a real JWT_SECRET:
#   openssl rand -base64 64

# 4. Start PostgreSQL (:5433) and Redis (:6379)
pnpm dev:infra

# 5. Apply migrations and load seed data
pnpm db:migrate:deploy
pnpm db:seed

# 6. Run the frontend (http://localhost:3000), API (http://localhost:3001)
#    and the execution worker
pnpm dev
```

The database scripts load the root `.env` automatically, so no per-package env
file or symlink is needed. Environment variables already injected by the host
take precedence over `.env`.

If your local database was created with `db push` before `0.8.0`, baseline it
once instead of applying the initial migration:

```bash
pnpm db:baseline
pnpm db:migrate:deploy
```

For schema changes during development, use `pnpm db:migrate` and commit the
generated migration. `pnpm db:push` is only for throwaway local databases.

For the worker only:

```bash
pnpm dev:worker
```

## Quality checks

```bash
pnpm lint     # Biome (lint + format check, no type-check)
pnpm build    # tsc across all workspaces (type-check + emit)
pnpm test     # API + worker unit tests
pnpm audit    # dependency vulnerabilities
```

## API overview

Base URL: `http://localhost:3001`

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Health check |
| `POST` | `/api/auth/register` | Create account, returns access token + refresh cookie |
| `POST` | `/api/auth/login` | Log in |
| `POST` | `/api/auth/refresh` | Rotate refresh token |
| `POST` | `/api/auth/logout` | Revoke all refresh tokens |
| `GET` | `/api/challenges` | List challenges |
| `GET` | `/api/challenges/:id` | Challenge detail (public test cases only) |
| `POST` | `/api/submissions` | Submit code for grading |
| `GET` | `/api/submissions` | Current user's submission history (filter by `status` and `challengeId`) |
| `GET` | `/api/submissions/:id` | Submission detail with test results |
| `POST` | `/api/executions` | Run code against public tests (ephemeral) |
| `GET` | `/api/executions/:runId` | Poll an ephemeral run |
| `GET` | `/metrics` | Prometheus metrics (`METRICS_TOKEN`) |
| `POST` | `/api/telemetry/errors` | Client error report (rate-limited) |

Protected routes expect `Authorization: Bearer <access-token>`. Responses use
`{ success: true, data }` or `{ success: false, error, details? }`.

## Architecture

```
apps/web ──▶ apps/api ──▶ PostgreSQL
                 │
                 ├── BullMQ ──▶ Redis ──▶ services/worker ──▶ Docker sandbox
                 └── rate limit + ephemeral run state in Redis
```

See [docs/architecture.md](docs/architecture.md) for request flows, execution
limits, sandbox isolation, the data model and operational notes.

## Frontend

`apps/web` is at **Phase 7**: Next.js App Router, strict TypeScript, Tailwind
CSS, the public landing page, a responsive app shell, the login/register
flow, the challenge catalog, the detail view, the Monaco editor with
Run/Submit, and the submission history and detail views.

The browser calls relative `/api/*` paths; Next.js proxies them to the API so
the HttpOnly refresh cookie stays same-origin. Set `API_URL` **at build time**
for the proxy and
`NEXT_PUBLIC_API_URL` only for direct browser calls (see
`apps/web/.env.example`). The access token is kept in memory and restored with
the refresh cookie on reload.

## Status

| Area | State |
|------|-------|
| API, auth, queue, worker, sandbox | Complete |
| Challenge and submission endpoints | Complete |
| Frontend | Phase 7 (catalog + detail + editor + history) |
| Hardening and technical debt | Complete (`0.8.0`) |
| Production readiness | Complete (`0.9.0`) |
| MVP target | `1.0.0` |

The next milestone is the MVP release and deployment (`1.0.0`).

## Project structure

```
apps/web/          Next.js frontend (port 3000)
apps/api/          Hono API (port 3001)
services/worker/   BullMQ consumer + Docker sandbox
packages/db/       Prisma schema, client and seed script
packages/execution-contracts/  Shared execution limits and run-state contract
packages/observability/  JSON logs, trace ids and Prometheus metrics
docs/              Public documentation
```

## Observability

- API and worker emit JSON logs with a shared `x-trace-id`; the API returns it
  in the response header and includes it in queued jobs.
- API metrics: `GET /metrics` (Prometheus). Worker metrics:
  `GET http://localhost:9464/metrics`, configurable with `WORKER_METRICS_PORT`.
  Both require `Authorization: Bearer $METRICS_TOKEN` when the variable is set.
- Client errors are reported to `POST /api/telemetry/errors` and logged
  server-side.
- `LOG_LEVEL` controls verbosity (default `info`). Logs never include user code,
  tokens or cookies.

## Security

- `JWT_SECRET` is required; the API fails fast if it is missing and rejects
  short secrets in production.
- Access tokens last 15 minutes; refresh tokens last 7 days and rotate on every
  use. Reuse revokes all sessions for that user, and a refresh token cannot be
  used as an access token.
- The worker removes expired refresh tokens every 24 hours (configurable); rows
  revoked before expiry are kept for replay detection.
- User code runs in disposable containers with no network, a non-root user,
  dropped capabilities, time/memory/output limits and a size-capped `/tmp`.
- The sandbox is verified against fork bombs, memory exhaustion, host
  filesystem access, privilege escalation, network isolation, disk exhaustion
  and compile-time abuse.
- The API caps request bodies, sends security headers, enforces Zod validation
  on every endpoint and protects `/metrics` with `METRICS_TOKEN`.
- Set `NODE_ENV=production` behind TLS so the refresh cookie is sent as
  `Secure`, and set `CORS_ORIGIN` to the public web origin.

See [docs/security.md](docs/security.md) for the threat model, controls,
production checklist and accepted risks.

## Operations

See [docs/runbook.md](docs/runbook.md) for deployment, environment variables,
health checks, scaling, backups, rollback and incident playbooks.

## License

MIT
