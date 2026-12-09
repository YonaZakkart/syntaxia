# Security

This document describes the security model of Syntaxia and the operational
requirements for a production deployment. It is the public summary of the
security audit performed for `0.9.0`.

## Threat model

The main untrusted inputs are:

- **User code** submitted for grading or executed with Run Code.
- **HTTP requests** to the API (auth, challenges, submissions, executions,
  telemetry).
- **Browser sessions**, where the refresh token is the long-lived credential.

The most valuable assets are the host running the worker, the database with
user accounts and private test cases, and the JWT signing secret.

## Controls

### Authentication and sessions

- Passwords are hashed with bcrypt (cost 10) and never logged.
- Access tokens are HS256 JWTs valid for 15 minutes; refresh tokens last 7 days
  and rotate on every use.
- Refresh tokens are high-entropy JWTs stored as indexed SHA-256 hashes (no
  slow password hash is needed) and delivered in an HttpOnly `SameSite=Strict`
  cookie scoped to `/api/auth/refresh`; reuse of a revoked token revokes every
  session for that user.
- Token types are enforced: a refresh token sent as `Authorization: Bearer` is
  rejected.
- `JWT_SECRET` is mandatory. The API refuses to start without it and requires at
  least 32 characters when `NODE_ENV=production`.
- Login performs the same bcrypt work for unknown accounts, so response time
  does not reveal registered emails.
- The browser keeps the access token in memory only; the cached user object in
  `localStorage` is display data, never used for authorization.

### API

- Every endpoint validates input with Zod; request bodies are capped at 1 MB and
  submitted code at 100 KB.
- Responses use security headers (`nosniff`, `SAMEORIGIN`, HSTS, referrer and
  permissions policies) and `X-Powered-By` is removed.
- CORS is open by default for local development and can be restricted with
  `CORS_ORIGIN` (comma-separated origins).
- Rate limiting runs in Redis: 100 req/min per IP globally, 5 registrations and
  10 logins per 15 minutes, 5 refreshes per 15 minutes, and 30 submissions or
  runs per minute per user.
- Private test cases are never returned by the public challenge or submission
  endpoints; hidden results are redacted to pass/fail, duration and error.
- Unknown or foreign submissions and runs return `404`, so IDs cannot be probed
  for existence.

### Sandbox

Every execution runs in a disposable Docker container with:

- no network (`NetworkMode: none`);
- uid `65534:65534`, all capabilities dropped and `no-new-privileges`;
- 1 CPU, `PidsLimit: 64`, memory limits without swap headroom;
- `/tmp` (64 MB) and `/var/tmp` (16 MB) as tmpfs mounts, so a program cannot
  fill the host disk;
- a 10-second compile timeout and a configurable run timeout;
- per-stream output caps;
- source files written through the exec stdin, never through shell arguments;
- `stop` + `remove` in a `finally` block.

The worker suite exercises the real sandbox against output flooding, timeouts,
host filesystem access, network access, `setuid(0)`, the tmpfs caps and a fork
bomb. A manual runner covers memory exhaustion and compile-time abuse:

```bash
ALLOW_ADVERSARIAL_SANDBOX=1 pnpm --filter @syntaxia/worker test:adversarial
```

### Observability and telemetry

- Logs are structured JSON and redact `authorization`, cookies, passwords,
  tokens and code; strings are truncated.
- `/metrics` on the API and the worker metrics server require
  `Authorization: Bearer $METRICS_TOKEN` when the variable is set.
- Client errors are accepted only through a rate-limited endpoint; the reported
  URL is stripped of query strings and hashes.

### Local single-user mode

For personal use, `SINGLE_USER_MODE=true` bypasses authentication and attaches a
fixed local user. The API binds to `127.0.0.1`, refuses to start with
`NODE_ENV=production`, and logs a warning. Never expose this mode on a network:
anyone who reaches the API acts as the local user. See
[local-mode.md](local-mode.md).

## Production checklist

- [ ] Set a random `JWT_SECRET` (at least 32 characters) and keep it out of
      source control.
- [ ] Set `METRICS_TOKEN` and `CORS_ORIGIN`; do not expose either metrics
      endpoint to the public internet.
- [ ] Serve the API and the web app over TLS so the refresh cookie is `Secure`.
- [ ] Use a shared Redis instance so rate limits span API replicas.
- [ ] Restrict PostgreSQL and Redis to the internal network; never expose them
      publicly.
- [ ] Pre-pull sandbox images and keep them updated; image tags are mutable.
- [ ] Keep the worker host dedicated to sandbox execution.
- [ ] Run `pnpm audit` in CI and review dependency updates.

## Accepted risks (pre-MVP)

| Risk | Rationale / plan |
|------|------------------|
| Registration reveals whether an email exists | Needed for the current UX; mitigated by the registration rate limit. |
| Minimum password length is 6 | Matches the current product copy; raise it and add breached-password checks after the MVP. |
| No per-account login lockout | The per-IP login rate limit covers the common case; add backoff per account post-MVP. |
| Rate limiting keys on the socket IP | Behind a proxy all users share the proxy IP; configure trusted proxy headers in the production runbook. |
| No CSP on the web app | Next.js inline scripts make a strict policy non-trivial; headers are added without CSP for now. |
| Sandbox images are referenced by tag | Digest pinning and a private registry are planned for the deployment. |

## Reporting a vulnerability

Do not open a public issue for security problems. Contact the maintainers
privately and include reproduction steps and the affected version.
