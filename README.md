# Syntaxia

Local-first coding practice platform and online judge. Solve challenges in the
browser, run code against public tests and submit solutions for grading in an
isolated Docker sandbox. Runs 100% locally as a single-user app, with a
galaxy of planets to conquer challenge by challenge.

## Quick start

Requirements: **Node.js 20+**, **pnpm 10+** and **Docker**.

```bash
git clone https://github.com/YonaZakkart/syntaxia.git
cd syntaxia
pnpm syntaxia.sh
```

Open <http://localhost:3000>. Local mode has no login: you are the only user.

`pnpm syntaxia.sh` starts PostgreSQL and Redis, applies migrations, seeds the
challenges and runs the web app, the API and the worker. `Ctrl+C` stops the app
processes and leaves the containers running; `pnpm syntaxia.sh --stop` shuts
everything down.

The first run can take a while: it installs dependencies, builds the TypeScript
sandbox image and downloads the images used by the seeded challenges.

## What you get

- Coding challenges with an integrated judge.
- TypeScript, JavaScript, Python, C++ and Java execution in the sandbox.
- Run Code against public tests without polluting the submission history.
- Submission history with per-test results and detail views.
- Local single-user mode: no registration, login or session setup.
- Local profile: first-run onboarding (name required), photo, per-language
  self-declared level, submission statistics and EXP/level progress.
- Galaxy progression: challenges unlock in order inside each planet (language)
  and zone (difficulty); completing a planet's first zone unlocks the next
  planet. Python first, then JavaScript, then TypeScript.
- Interface in English and Spanish (challenge statements stay in English).
- Secure execution: no network, non-root user, CPU/memory/output/disk limits.

## Commands

| Command | What it does |
|---------|--------------|
| `pnpm syntaxia.sh` | Start infrastructure, database and all processes |
| `pnpm syntaxia.sh --stop` | Stop PostgreSQL and Redis |
| `pnpm lint` | Biome lint and format check |
| `pnpm build` | Type-check and build every workspace |
| `pnpm test` | API, worker and package tests |
| `pnpm db:seed` | Reload languages and challenges (idempotent) |
| `pnpm dev:infra:down` | Same as `--stop` |

## How it works

```
Browser → Next.js → Hono API → PostgreSQL
                         │
                         └── BullMQ/Redis → worker → Docker sandbox
```

The browser talks to the Next.js app, which proxies `/api/*` to the API. The API
queues submissions in Redis; the worker runs each test case in a disposable
Docker container and stores the result.

## Local mode

The default `.env` is tuned for a single user on your machine: the API creates a
fixed local user, the web skips login, rate limits are disabled, the API listens
on `127.0.0.1` and logs are human-readable. The API refuses to start in this
mode with `NODE_ENV=production`.

To use the normal register/login flow, set `SINGLE_USER_MODE="false"` and
`RATE_LIMIT_DISABLED="0"` in `.env`. See [docs/local-mode.md](docs/local-mode.md).

## Documentation

- [Architecture](docs/architecture.md) — modules, flows, data model, limits.
- [Local mode](docs/local-mode.md) — single-user setup and configuration.
- [Security](docs/security.md) — threat model, controls and accepted risks.
- [Production runbook](docs/runbook.md) — deployment, rollback and incidents
  (public deployment is post-1.0.0).

## Stack

- **Monorepo**: pnpm workspaces
- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS 4
- **API**: Node.js, Hono, Zod, Prisma
- **Database**: PostgreSQL 16
- **Queue**: Redis 7 + BullMQ 6
- **Execution**: Docker sandbox via dockerode
- **Tooling**: Biome, TypeScript, GitHub Actions

## License

MIT
