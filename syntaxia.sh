#!/usr/bin/env bash
# Start Syntaxia locally: infrastructure, migrations, seed and all processes.
set -euo pipefail

cd "$(dirname "$0")"

if [ -t 1 ]; then
  CYAN=$'\033[36m'
  YELLOW=$'\033[33m'
  RED=$'\033[31m'
  RESET=$'\033[0m'
else
  CYAN=""
  YELLOW=""
  RED=""
  RESET=""
fi

info() { printf '%s[syntaxia]%s %s\n' "$CYAN" "$RESET" "$*"; }
warn() { printf '%s[syntaxia]%s %s\n' "$YELLOW" "$RESET" "$*" >&2; }
fail() {
  printf '%s[syntaxia]%s %s\n' "$RED" "$RESET" "$*" >&2
  exit 1
}

usage() {
  cat <<'EOF'
Usage: ./syntaxia.sh [--stop] [--help]

Starts PostgreSQL and Redis, applies migrations, seeds the database, builds the
TypeScript sandbox image when needed and runs the web app, the API and the
worker.

  --stop   Stop PostgreSQL and Redis (docker compose down)
  --help   Show this help

Open http://localhost:3000 afterwards. Local mode has no login.
EOF
}

case "${1:-}" in
  -h | --help)
    usage
    exit 0
    ;;
  --stop)
    info "Stopping PostgreSQL and Redis"
    pnpm dev:infra:down
    exit 0
    ;;
  "")
    ;;
  *)
    usage
    fail "Unknown option: $1"
    ;;
esac

command -v node >/dev/null 2>&1 || fail "Node.js 20+ is required: https://nodejs.org"
command -v pnpm >/dev/null 2>&1 || fail "pnpm 10+ is required: corepack enable"
command -v docker >/dev/null 2>&1 || fail "Docker is required: https://docs.docker.com/get-docker/"
docker info >/dev/null 2>&1 || fail "The Docker daemon is not running"

if [ ! -f .env ]; then
  info "Creating .env from .env.example"
  cp .env.example .env
fi

if ! grep -qE '^JWT_SECRET=.+' .env; then
  fail "JWT_SECRET is missing in .env"
fi

if [ ! -d node_modules ]; then
  info "Installing dependencies"
  pnpm install
fi

for port in 3000 3001; do
  if command -v ss >/dev/null 2>&1 && ss -ltn 2>/dev/null | grep -qE "[:.]${port} "; then
    fail "Port ${port} is already in use. Stop the running app first."
  fi
done

info "Starting PostgreSQL and Redis"
pnpm dev:infra

info "Waiting for PostgreSQL"
for _ in $(seq 1 30); do
  docker exec syntaxia-postgres pg_isready -U postgres >/dev/null 2>&1 && break
  sleep 1
done
docker exec syntaxia-postgres pg_isready -U postgres >/dev/null 2>&1 ||
  fail "PostgreSQL did not become ready"

info "Waiting for Redis"
for _ in $(seq 1 30); do
  docker exec syntaxia-redis redis-cli ping >/dev/null 2>&1 && break
  sleep 1
done
docker exec syntaxia-redis redis-cli ping >/dev/null 2>&1 ||
  fail "Redis did not become ready"

info "Preparing Prisma client"
pnpm db:generate
pnpm --filter @syntaxia/db build

info "Applying migrations"
if ! pnpm db:migrate:deploy; then
  fail "Migrations failed. If this database was created with 'db push', run 'pnpm db:baseline' once and retry."
fi

info "Seeding languages and challenges"
pnpm db:seed

if ! docker image inspect syntaxia/typescript-runner >/dev/null 2>&1; then
  info "Building the TypeScript sandbox image"
  docker build -f docker/typescript.Dockerfile -t syntaxia/typescript-runner docker/
fi

info "Starting web (:3000), API (:3001) and worker"
info "Open http://localhost:3000 — local mode, no login"
warn "Press Ctrl+C to stop the app processes; PostgreSQL and Redis stay up."
exec pnpm dev
