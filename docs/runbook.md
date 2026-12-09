# Production runbook

Operational guide for deploying and running Syntaxia in staging and production.
It covers configuration, deployment, health checks, scaling, rollback and the
most likely incidents. Security controls and accepted risks live in
[security.md](security.md).

## 1. Topology

| Component | Requirements |
|-----------|--------------|
| `apps/web` | Node.js 20, serves the Next.js app and proxies `/api/*` |
| `apps/api` | Node.js 20, stateless apart from PostgreSQL and Redis |
| `services/worker` | Node.js 20 + Docker daemon (sandbox execution) |
| PostgreSQL | 16, internal network only |
| Redis | 7, shared by every API replica and worker |

The worker host runs user code: keep it dedicated, do not co-locate it with the
database, and never expose the Docker socket to the API or web containers.

## 2. Environment

| Variable | Required | Notes |
|----------|----------|-------|
| `DATABASE_URL` | Yes | `postgresql://…` reachable from API and worker |
| `REDIS_URL` | Yes | Shared instance so rate limits span API replicas |
| `JWT_SECRET` | Yes | `openssl rand -base64 64`; at least 32 characters in production |
| `NODE_ENV` | Yes | `production` enables the `Secure` refresh cookie |
| `CORS_ORIGIN` | Yes | Public web origin(s), comma-separated |
| `METRICS_TOKEN` | Yes | Bearer token for API `/metrics` and worker `/metrics` |
| `PORT` | No | API port, default `3001` |
| `API_HOST` | No | Bind address; defaults to `0.0.0.0` in normal mode and `127.0.0.1` in single-user mode |
| `SINGLE_USER_MODE` | No | Local only; must be unset or `false` in production |
| `RATE_LIMIT_DISABLED` | No | Local only; keep unset in production |
| `LOG_LEVEL` | No | `info` in production |
| `LOG_FORMAT` | No | `json` in production (`pretty` is for local use) |
| `WORKER_METRICS_PORT` | No | Default `9464` |
| `WORKER_CONCURRENCY` | No | Jobs per worker process, default `1`, max `16` |
| `SANDBOX_WARMUP` | No | Defaults to enabled in production; `0` disables |
| `REFRESH_TOKEN_CLEANUP_INTERVAL_MS` | No | Default 24 h, minimum 60 s |
| `API_URL` | Web | Server-side API origin for the Next.js rewrite; **set it when building** the web app |
| `NEXT_PUBLIC_API_URL` | Web | Only for direct browser calls; prefer the proxy |

Secrets belong in the platform secret manager, never in the image or the repo.

## 3. Deploy

```bash
pnpm install --frozen-lockfile
pnpm db:generate
pnpm db:migrate:deploy     # applies pending migrations, never resets
pnpm build                 # type-check + emit every workspace
```

The web build embeds the Next.js rewrite target, so build it with `API_URL`
pointing at the API (for example `API_URL=https://api.example.com pnpm --filter
@syntaxia/web build`). Changing `API_URL` at `next start` time is not enough.

Then start each process with the production environment:

```bash
node apps/api/dist/index.js
node services/worker/dist/index.js
pnpm --filter @syntaxia/web start
```

Before receiving traffic:

1. Build the local sandbox image once per host:
   `docker build -f docker/typescript.Dockerfile -t syntaxia/typescript-runner docker/`
2. Pre-pull the language images (or leave `SANDBOX_WARMUP` enabled so the worker
   pulls them at startup). Pin digests in the deployment manifest so a mutable
   tag cannot change the runtime under you.
3. Confirm the API answers `GET /` and the worker answers `GET /health`.
4. Scrape `GET /metrics` with `Authorization: Bearer $METRICS_TOKEN`.

## 4. Health checks and alerts

| Check | Expected |
|-------|----------|
| API `GET /` | `200 {"message":"Syntaxia API is running"}` |
| Worker `GET /health` | `200 {"status":"ok"}` |
| API `/metrics` | `200` with token, `401` without it |
| Worker `/metrics` | `200` with token, `401` without it |

Suggested alerts (from `docs/architecture.md`):

- Queue waiting > 100 for 5 minutes.
- Job wait p95 > 30 s.
- API 5xx rate > 5% over 15 minutes.
- Worker job failures > 1% over 15 minutes.
- No worker heartbeats/metrics for 2 minutes.

## 5. Scaling

- The API is stateless: replicate behind the load balancer. Keep one shared
  Redis so rate-limit buckets are global.
- Scale the worker horizontally by adding processes or hosts. Each concurrent
  job may start one container; size CPU and memory for
  `WORKER_CONCURRENCY × limits`.
- Raise `WORKER_CONCURRENCY` only after checking host capacity. Run Code jobs
  have priority 1 and grading priority 2, so interactive runs stay responsive
  under a grading backlog.
- The submission history `count` is O(n) per page. At large volumes, switch to
  keyset pagination or cached counters before scaling reads.

## 6. Migrations and backups

- Migrations are forward-only (`prisma migrate deploy`). Never use `db push`
  outside throwaway local databases.
- Take a `pg_dump` before a release that changes the schema:

  ```bash
  pg_dump "$DATABASE_URL" --format=custom --file=syntaxia-$(date +%F).dump
  ```

- Restore with `pg_restore --clean --if-exists`. For destructive changes use an
  expand/contract sequence: add, backfill, switch the code, then drop.

## 7. Rollback

1. Redeploy the previous image or commit.
2. Roll back the schema only by restoring the pre-release dump; otherwise ship a
   forward fix, because migrations do not have down steps.
3. Keep the database compatible with the previous app version during a rolling
   deploy (expand/contract).

## 8. Incident playbooks

**Queue stuck / jobs not processed**
Check that a worker is running, connected to the same Redis and logging
`worker_started`. Inspect `syntaxia_queue_jobs{state="waiting"}` and the worker
`/health`. Restarting a worker is safe: BullMQ re-delivers unfinished jobs.

**API 5xx spike**
Check API logs for `unhandled_error` with the `traceId`, then correlate with the
worker using the same id. Verify PostgreSQL and Redis connectivity.

**Submissions stuck in `QUEUED`**
The API enqueued but no worker consumed it, or the enqueue failed. If the
enqueue failed the API marks the submission `SYSTEM_ERROR` and returns `503`.

**`SYSTEM_ERROR` with image errors**
The sandbox image is missing or the pull failed. Build the local
`syntaxia/typescript-runner` image or restore registry access; check
`sandbox_image_warmup_failed` logs.

**Metrics return 401**
The scraper is not sending `Authorization: Bearer $METRICS_TOKEN`, or the token
differs between API and worker.

**Refresh loop / users logged out**
A refresh token was reused: all sessions for that user are revoked by design.
If it happens broadly, check clock skew and that the API replicas share
`JWT_SECRET`.

**Rate limiting blocks legitimate traffic**
Limits key on the socket IP. Behind a proxy every user shares the proxy address;
put the proxy on a private network and size the global limit accordingly.
Do not blindly trust `X-Forwarded-For` without a trusted-proxy configuration.

## 9. Security checklist

- [ ] TLS terminates in front of the web app and the API.
- [ ] `JWT_SECRET` and `METRICS_TOKEN` come from the secret manager.
- [ ] `CORS_ORIGIN` lists only the public web origin.
- [ ] PostgreSQL and Redis are not reachable from the internet.
- [ ] `/metrics` is reachable only from the scraper network.
- [ ] Sandbox images are pre-pulled and pinned by digest.
- [ ] The worker host has no sensitive data or credentials beyond the app env.
- [ ] Backups are scheduled and a restore has been tested.
- [ ] `pnpm audit` runs in CI and dependency updates are reviewed.

## 10. Staging checklist

- [ ] Staging uses production-like values for `NODE_ENV`, `JWT_SECRET`,
      `CORS_ORIGIN` and `METRICS_TOKEN` (not the local defaults).
- [ ] Migrations apply cleanly from the initial migration on a fresh database.
- [ ] Login, Run Code and a full submission work end to end.
- [ ] Metrics are scraped and the alert rules fire in a dry run.
- [ ] A rollback to the previous image has been rehearsed.

## 11. Release process

1. Merge the release branch to `dev` and let CI pass.
2. Open `dev → main`, merge it and tag `vX.Y.Z` **after** the merge.
3. Publish the GitHub release with the generated notes.
4. Confirm the deployed version and keep the previous image available for
   rollback.
