#!/usr/bin/env bash
# Points the domain back at the old site.
set -euo pipefail
SITE=/etc/nginx/sites-enabled
sudo rm -f "$SITE/aaple-guruji-app"
sudo ln -sfn /etc/nginx/sites-available/aapleguruji "$SITE/aapleguruji"
sudo nginx -t && sudo systemctl reload nginx
echo "The old site is back."
