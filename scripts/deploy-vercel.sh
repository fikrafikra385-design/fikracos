#!/usr/bin/env bash
# Paracos: GitHub repo + Vercel project + env vars + production deploy.
# Secrets are read from .env.local and piped to the CLI; they are never printed.
set -uo pipefail
cd "$(dirname "$0")/.."
LOG=.deploy.log
: > "$LOG"
log() { echo "[paracos] $*" | tee -a "$LOG"; }
VC="bunx vercel"
PROJECT="paracos"

get() { grep -E "^$1=" .env.local | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//'; }
ensure_local() { # generate a secret once and keep it in .env.local
  if [ -z "$(get "$1")" ]; then echo "$1=\"$(openssl rand -hex "$2")\"" >> .env.local; log "generated $1"; fi
}

log "1/6 commit"
git add -A
git commit -qm "Paracos B2B: Meta CAPI, admin shell, social buttons, laboratoire, catalog chunks" 2>&1 | tee -a "$LOG" || true

log "2/6 GitHub"
if git remote get-url origin >/dev/null 2>&1; then
  git push -u origin HEAD 2>&1 | tee -a "$LOG"
else
  gh repo create "$PROJECT" --private --source=. --remote=origin --push 2>&1 | tee -a "$LOG"
fi
log "repo: $(git remote get-url origin 2>/dev/null)"

log "3/6 Vercel project (unlinking from para-fikra)"
rm -rf .vercel
$VC project add "$PROJECT" 2>&1 | tail -2 | tee -a "$LOG"
$VC link --yes --project "$PROJECT" 2>&1 | tail -3 | tee -a "$LOG"
$VC git connect --yes 2>&1 | tail -3 | tee -a "$LOG" || log "git connect skipped"

log "4/6 environment variables"
ensure_local SYNC_SECRET_KEY 32
ensure_local LEAD_IP_SALT 16
setenv() {
  local name=$1 val=$2 target
  [ -z "$val" ] && { log "skip $name (empty)"; return; }
  for target in production development; do
    $VC env rm "$name" "$target" --yes >/dev/null 2>&1 || true
    if printf '%s' "$val" | $VC env add "$name" "$target" >/dev/null 2>&1; then :; else log "FAILED $name ($target)"; fi
  done
  log "env $name ok"
}
for key in NEXT_PUBLIC_SUPABASE_URL NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY SUPABASE_URL SUPABASE_PUBLISHABLE_KEY \
           SUPABASE_SECRET_KEY SUPABASE_JWKS_URL CLOUDINARY_URL NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME \
           SYNC_SECRET_KEY LEAD_IP_SALT; do
  setenv "$key" "$(get "$key")"
done

log "5/6 first production deploy"
OUT=$($VC deploy --prod --yes 2>&1); echo "$OUT" | tail -8 | tee -a "$LOG"
SITE=$(echo "$OUT" | grep -Eo 'https://[a-z0-9.-]+\.vercel\.app' | grep -v -- '-[a-z0-9]\{9\}-' | head -1)
[ -z "$SITE" ] && SITE=$(echo "$OUT" | grep -Eo 'https://[a-z0-9.-]+\.vercel\.app' | tail -1)
log "site: $SITE"

log "6/6 NEXT_PUBLIC_SITE_URL + redeploy"
if [ -n "$SITE" ]; then
  setenv NEXT_PUBLIC_SITE_URL "$SITE"
  $VC deploy --prod --yes 2>&1 | tail -4 | tee -a "$LOG"
fi
log "DONE"
