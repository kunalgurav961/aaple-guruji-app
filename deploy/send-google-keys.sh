#!/usr/bin/env bash
# Run on your own computer. Copies the Google keys from backend/.env to the server's backend/.env
# and restarts the app. Nothing is shown on the screen.
set -euo pipefail
cd "$(dirname "$0")/.."
KEYS=$(grep -E '^GOOGLE_CLIENT_(ID|SECRET)=.+' backend/.env)
[ "$(wc -l <<<"$KEYS")" -eq 2 ] || { echo "Fill in both Google keys in backend/.env first."; exit 1; }
ssh "${1:-aaple-guruji}" 'set -e
  cd /var/www/aaple-guruji-app/backend
  umask 077
  { grep -v "^GOOGLE_CLIENT_" .env; cat; } > .env.new
  mv .env.new .env
  kill "$(systemctl show -p MainPID --value aaple-guruji-app)"' <<<"$KEYS"
echo "DONE: the keys are on the server. Wait 5 seconds and log in."
