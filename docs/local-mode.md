# Local single-user mode

Syntaxia can run as a personal, single-user app: no registration, no login and
no session management. This is the default for local development and is meant
only for a machine you control.

## What changes

| Area | Local mode |
|------|------------|
| Auth | The API attaches a fixed user to every request; the web enters directly |
| Rate limits | Disabled (`RATE_LIMIT_DISABLED=1` or single-user mode) |
| API binding | `127.0.0.1` by default (`API_HOST` overrides it) |
| Metrics | `/metrics` stays open when `METRICS_TOKEN` is empty |
| Logs | `LOG_FORMAT=pretty` prints readable lines instead of JSON |
| Worker | `WORKER_CONCURRENCY=1` and `SANDBOX_WARMUP=1` |
| JWT | A fixed development secret in `.env`; sessions survive restarts |

The normal flow (register, login, rotating refresh tokens, rate limits) is
untouched and remains the production path.

## How it works

- `SINGLE_USER_MODE=true` makes the API create or reuse the user identified by
  `SINGLE_USER_EMAIL` (default `local@syntaxia.local`) at startup. Its password
  is random and not usable for login.
- `authMiddleware` attaches that user without reading the `Authorization`
  header.
- `GET /api/auth/mode` is public and returns `{ singleUser, user }`; the web
  calls it on load and skips the login screen.
- The API refuses to start if `SINGLE_USER_MODE` is enabled together with
  `NODE_ENV=production`.

## Configuration

```env
SINGLE_USER_MODE="true"
SINGLE_USER_EMAIL="local@syntaxia.local"
SINGLE_USER_NAME="Local User"
RATE_LIMIT_DISABLED="1"
API_HOST="127.0.0.1"
LOG_FORMAT="pretty"
METRICS_TOKEN=""
WORKER_CONCURRENCY="1"
SANDBOX_WARMUP="1"
JWT_SECRET="<fixed development secret>"
```

All of these live in `.env` (ignored by git). `.env.example` ships with safe
local defaults.

## Switching back to the normal flow

Set `SINGLE_USER_MODE="false"` and `RATE_LIMIT_DISABLED="0"`, restart the API
and use `/register` or `/login`. Existing submissions stay attached to the local
user; create a new account to start a separate history.

## Security

Single-user mode bypasses authentication. The defaults reduce the exposure:

- The API listens on loopback only.
- The API refuses to start with `NODE_ENV=production`.
- The startup log prints `single_user_mode_enabled` as a warning.

Never expose this API on a network interface or behind a public proxy while the
mode is enabled. If you need remote access, turn the mode off and use the normal
authentication flow, or put the whole machine behind a trusted VPN.

## Profile, language and progression

On first use the web asks for a display name (required, suggested default
`LocalUser`) before entering the workspace. The profile also stores an
optional avatar photo, a self-declared level per language and the interface
language (`en`/`es`, switchable in the landing header or the profile), all in
the local PostgreSQL database — nothing is kept only in the browser. Challenge
statements remain in English.

Progress is derived from submissions: a challenge unlocks the next one in its
planet, completing a planet's first zone unlocks the next planet, and the
first passing submission per challenge grants EXP toward your level (see
[architecture.md](architecture.md)).

## Resetting the local user

To start with a clean identity, change `SINGLE_USER_EMAIL` to a new address; the
API creates it on the next start. Old submissions remain under the previous
user. For a completely fresh database, recreate the local PostgreSQL volume and
run the migrations and seed again.
