#!/usr/bin/env bash
# Run once on the server. Moves the prepared app to /var/www, starts it and points the domain at it.
# The old site's code, database and process are left alone. deploy/go-back.sh brings the old site back.
set -euo pipefail
APP=/var/www/aaple-guruji-app
SITE=/etc/nginx/sites-enabled

if [ ! -e "$APP" ]; then sudo mv "$HOME/aaple-guruji-app" "$APP"; fi

sudo cp "$APP/deploy/aaple-guruji-app.service" /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable aaple-guruji-app
sudo systemctl restart aaple-guruji-app
for _ in $(seq 15); do curl -fs http://127.0.0.1:3100/api/v1/settings >/dev/null && ok=1 && break; sleep 1; done
[ "${ok:-}" ] || { echo "The new app did not start. The domain still shows the old site."; exit 1; }

sudo cp "$APP/deploy/nginx.conf" /etc/nginx/sites-available/aaple-guruji-app
sudo rm -f "$SITE/aapleguruji" # only the link; the old settings stay in sites-available
sudo ln -sfn /etc/nginx/sites-available/aaple-guruji-app "$SITE/aaple-guruji-app"
if ! sudo nginx -t; then
  bash "$APP/deploy/go-back.sh"
  exit 1
fi
sudo systemctl reload nginx
echo "DONE: https://aapleguruji.in now shows the new app."
