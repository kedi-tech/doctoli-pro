#!/bin/sh
# Runs on the server, from the repo folder. $1 = the server's public IP,
# $2 = the backend's public address (optional; defaults to the IP).
set -e
export API_URL="${2:-http://$1:3008}"
echo "API_URL=$API_URL" > .env
echo "Backend address baked into this build: $API_URL"
# One DÔCTÔLI build at a time on the server: parallel builds run it out of memory.
LOCK=; command -v flock >/dev/null && LOCK="flock $HOME/doctoli/.build.lock"
$LOCK docker compose -p doctoli-pro up -d --build --remove-orphans
docker image prune -f >/dev/null
