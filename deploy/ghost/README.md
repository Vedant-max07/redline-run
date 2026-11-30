# Canyon Circuit: Redline Run — self-hosted ghost racing

This Compose stack serves the production `dist/` game with Caddy and runs the authoritative ghost service as a separate Node 22 container. Caddy obtains and renews HTTPS certificates and proxies `/ghost-v1/*` (including WebSocket upgrades) to the ghost service. The browser endpoint is generated into the final static bundle at deploy time; the checked-in `public/multiplayer/bootstrap.json` remains disabled in Manus Preview until a real host is configured.

## Requirements

Use an internet-reachable Linux host with Docker Engine and the Docker Compose plugin, a public DNS A/AAAA record for the host, and inbound TCP ports 80 and 443 open. Set `GAME_HOST`, the matching canonical `GAME_ORIGIN`, `GHOST_WSS_URL`, and `ACME_EMAIL` in `.env`. Keep the WSS URL on the same host and use `wss://<GAME_HOST>/ghost-v1/ws`. Caddy needs public DNS and ports 80/443 to obtain TLS certificates.

## Deploy

From the project root on the host:

```sh
cp deploy/ghost/.env.example deploy/ghost/.env
# Edit deploy/ghost/.env with the real host and certificate email.
bash deploy/ghost/deploy.sh
```

The script runs the project's production build (including the server simulation bundle and unchanged transfer-size check), injects the WSS endpoint into `dist/multiplayer/bootstrap.json`, builds/starts the containers, checks `/ghost-v1/healthz`, and performs a WebSocket protocol handshake using the exact allowed browser origin. Deploy the game and simulation together; the service build identifier is `canyon-ghost-v1`.

The deployment is intentionally not activated in this Manus Preview. No host, DNS name or certificate email is configured in this project. Do not publish the endpoint until the script's HTTP health and WSS handshake checks pass on the actual host.

## Operations

```sh
docker compose --env-file deploy/ghost/.env -f deploy/ghost/compose.yaml logs -f
docker compose --env-file deploy/ghost/.env -f deploy/ghost/compose.yaml ps
docker compose --env-file deploy/ghost/.env -f deploy/ghost/compose.yaml down
```

The service stores rooms in memory; restarts clear all active rooms. It has explicit room/client/rate limits and is designed for casual ghost rooms, not ranked matchmaking or DDoS resistance. `ALLOWED_ORIGINS` is an origin check, not authentication.
