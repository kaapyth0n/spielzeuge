#!/usr/bin/env bash
# Deploy the anonymous counter of ON AIR. No port is published on the host.
# The numbers stay on the server in /opt/spielzeuge-pulse/data.
set -euo pipefail
cd "$(dirname "$0")/.."
server="root@46.62.166.228"
rsync -az --exclude=data --exclude=test.mjs server/pulse/ "$server:/opt/spielzeuge-pulse/"
ssh "$server" 'bash -se' <<'REMOTE'
cd /opt/spielzeuge-pulse
mkdir -p data
# The container runs as the user node.
chown 1000:1000 data
docker compose up -d --build
cd /opt/shared-proxy
if ! grep -Fq 'reverse_proxy @pulse spielzeuge-pulse:8791' Caddyfile; then
  grep -q '^spielzeuge.kapitonov.su {$' Caddyfile
  backup="Caddyfile.bak-pulse-$(date +%Y%m%d-%H%M%S)"
  cp Caddyfile "$backup"
  # Write in place because the existing file is bind mounted by Caddy.
  sed '/^spielzeuge\.kapitonov\.su {$/a\
\t@pulse path /on-air/pulse /on-air/pulse/health\
\treverse_proxy @pulse spielzeuge-pulse:8791' "$backup" > Caddyfile
  if ! docker exec shared-caddy caddy validate --config /etc/caddy/Caddyfile || ! docker exec shared-caddy caddy reload --config /etc/caddy/Caddyfile; then
    cat "$backup" > Caddyfile
    exit 1
  fi
fi
REMOTE
curl --retry 5 --retry-delay 2 -fsS https://spielzeuge.kapitonov.su/on-air/pulse/health | grep -F 'PULSE'
