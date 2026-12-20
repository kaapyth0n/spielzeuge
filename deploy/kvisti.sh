#!/usr/bin/env bash
# Deploy the small, isolated room relay. No port is published on the host.
set -euo pipefail
cd "$(dirname "$0")/.."
server="root@46.62.166.228"
rsync -az --exclude=node_modules server/kvisti/ "$server:/opt/spielzeuge-kvisti/"
ssh "$server" 'bash -se' <<'REMOTE'
cd /opt/spielzeuge-kvisti
docker compose up -d --build
cd /opt/shared-proxy
if ! grep -Fq 'reverse_proxy @kvisti spielzeuge-kvisti:8790' Caddyfile; then
  grep -q '^spielzeuge.kapitonov.su {$' Caddyfile
  backup="Caddyfile.bak-kvisti-$(date +%Y%m%d-%H%M%S)"
  cp Caddyfile "$backup"
  # Write in place because the existing file is bind mounted by Caddy.
  sed '/^spielzeuge\.kapitonov\.su {$/a\
\t@kvisti path /kvisti/wire /kvisti/health\
\treverse_proxy @kvisti spielzeuge-kvisti:8790' "$backup" > Caddyfile
  if ! docker exec shared-caddy caddy validate --config /etc/caddy/Caddyfile || ! docker exec shared-caddy caddy reload --config /etc/caddy/Caddyfile; then
    cat "$backup" > Caddyfile
    exit 1
  fi
fi
REMOTE
curl --retry 5 --retry-delay 2 -fsS https://spielzeuge.kapitonov.su/kvisti/health | grep -F 'KVISTI'
