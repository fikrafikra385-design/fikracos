#!/usr/bin/env bash
# Push the latest commit (GitHub is connected, so Vercel builds it) and force a production deploy.
set -uo pipefail
cd "$(dirname "$0")/.."
LOG=.deploy.log
: > "$LOG"
git push 2>&1 | tee -a "$LOG"
bunx vercel deploy --prod --yes 2>&1 | tail -8 | tee -a "$LOG"
echo "[paracos] status: $(curl -s -o /dev/null -w '%{http_code}' https://paracos.vercel.app)" | tee -a "$LOG"
echo "[paracos] DONE" | tee -a "$LOG"
