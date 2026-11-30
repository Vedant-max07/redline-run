#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
ENV_FILE="$ROOT/deploy/ghost/.env"
if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing $ENV_FILE. Copy .env.example there and set a real DNS host, origin and certificate email." >&2
  exit 2
fi
set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

: "${GAME_HOST:?Set GAME_HOST in deploy/ghost/.env}"
: "${GAME_ORIGIN:?Set GAME_ORIGIN in deploy/ghost/.env}"
: "${GHOST_WSS_URL:?Set GHOST_WSS_URL in deploy/ghost/.env}"
: "${ACME_EMAIL:?Set ACME_EMAIL in deploy/ghost/.env}"

cd "$ROOT"
pnpm build
node deploy/ghost/configure-build.mjs

docker compose --env-file "$ENV_FILE" -f deploy/ghost/compose.yaml up -d --build

for attempt in $(seq 1 30); do
  if curl --fail --silent --show-error "https://${GAME_HOST}/ghost-v1/healthz" >/tmp/canyon-ghost-health.json; then
    break
  fi
  if [[ "$attempt" -eq 30 ]]; then
    echo "Ghost health endpoint did not become ready; inspect: docker compose -f deploy/ghost/compose.yaml logs" >&2
    exit 1
  fi
  sleep 2
done

node ghost-source/deploy-smoke.mjs "$GHOST_WSS_URL" "$GAME_ORIGIN"
echo "Game and ghost service are live at https://${GAME_HOST}"
