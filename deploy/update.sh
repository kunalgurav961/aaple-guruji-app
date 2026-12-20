#!/usr/bin/env bash
# Run on the server: bash deploy/update.sh <branch>
# Gets the newest code of the branch, builds it and restarts the app. If a build fails, the live app stays as it was.
set -euo pipefail
BRANCH=${1:?Usage: bash deploy/update.sh <branch>}
cd "$(dirname "$0")/.."

git fetch origin
git switch "$BRANCH"
git merge --ff-only "origin/$BRANCH"

(cd backend && npm ci --no-audit --no-fund && rm -rf dist.new && npx tsc --outDir dist.new)
(cd frontend && npm ci --no-audit --no-fund && npx vite build --outDir dist.new --emptyOutDir)
for part in backend frontend; do
  rm -rf "$part/dist.old"
  mv "$part/dist" "$part/dist.old"
  mv "$part/dist.new" "$part/dist"
done

# The app runs as this user, so no sudo is needed: systemd starts it again by itself.
kill "$(systemctl show -p MainPID --value aaple-guruji-app)"
for _ in $(seq 20); do sleep 1; curl -fs http://127.0.0.1:3100/api/v1/settings >/dev/null && echo "DONE: $(git log --oneline -1)" && exit 0; done
echo "The app did not start. See: journalctl -u aaple-guruji-app -n 50"
exit 1
