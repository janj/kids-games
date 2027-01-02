#!/bin/bash
# Checks and zips public/, then sends it to PageSpots. Only a check unless you add --publish.
#   scripts/publish.sh            check the zip with PageSpots; the live site doesn't change
#   scripts/publish.sh --publish  make it the live site
# The access token is in the macOS Keychain, never in this repo. To save one:
#   security add-generic-password -U -a "$USER" -s pagespots-kids-games -w
set -euo pipefail
cd "$(dirname "$0")/.."

case "${1:-}" in
  '') action=validate ;;
  --publish) action=publish ;;
  *) echo "usage: scripts/publish.sh [--publish]" >&2; exit 2 ;;
esac

python3 ~/src/pagespots/scripts/check-site.py public
rm -f kids-games.zip # or removed files would stay in it
(cd public && zip -q -r -X ../kids-games.zip . -x '.*')

token=$(security find-generic-password -a "$USER" -s pagespots-kids-games -w 2>/dev/null) || {
  echo "No token in the Keychain. The top of this script says how to save one." >&2; exit 1; }
[[ $token =~ ^ps_[A-Za-z0-9_-]+$ ]] || { echo "The saved token doesn't look like a PageSpots one (ps_...). Save it again." >&2; exit 1; }

# The token goes in on stdin, so it isn't in the list of running programs.
printf 'header = "Authorization: Bearer %s"\n' "$token" |
  curl --config - --silent --show-error --fail-with-body --max-time 120 \
    -X POST -H 'Content-Type: application/zip' --data-binary @kids-games.zip \
    "https://pagespots.app/api/sites/kids-games/$action"
echo
echo "$action: done, $(grep -o "'.*'" public/js/version.js)"
