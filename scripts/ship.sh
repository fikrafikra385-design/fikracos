#!/usr/bin/env bash
# One-shot: push to GitHub (main), load .env.production.local into Vercel production, deploy.
# Safe on a flaky network: every network step retries. Re-run it any time; it picks up where it stopped.
# The GitHub token is read from $GH_TOKEN or prompted. It is never written to disk or stored in the git remote.
set -uo pipefail
cd "$(dirname "$0")/.."

REPO_URL="${REPO_URL:-https://github.com/fikrafikra385-design/fikracos.git}"
VERCEL_PROJECT="${VERCEL_PROJECT:-fikracos}"
ENV_FILE="${ENV_FILE:-.env.production.local}"
VC="${VC:-bunx vercel}"

retry() { # retry <attempts> <cmd...>
  local n=$1; shift; local i
  for ((i = 1; i <= n; i++)); do
    "$@" && return 0
    echo "   attempt $i/$n failed, retrying in $((i * 5))s..." >&2
    sleep $((i * 5))
  done
  return 1
}

# 1. GitHub ---------------------------------------------------------------------
if [ -z "${GH_TOKEN:-}" ]; then
  read -rsp "GitHub token (input hidden): " GH_TOKEN; echo
fi
[ -n "$GH_TOKEN" ] || { echo "No token."; exit 1; }

git branch -M main
if git remote get-url origin >/dev/null 2>&1; then git remote set-url origin "$REPO_URL"; else git remote add origin "$REPO_URL"; fi

if [ -n "$(git status --porcelain)" ]; then
  git add -A
  git -c user.name="$(git log -1 --format=%an)" -c user.email="$(git log -1 --format=%ae)" commit -q -m "Update before publish"
fi
# .env files must never be published
if git ls-files | grep -E '(^|/)\.env($|\.)' | grep -v '\.env\.example$'; then
  echo "A .env file is tracked by git. Aborting."; exit 1
fi

AUTH="AUTHORIZATION: basic $(printf 'x-access-token:%s' "$GH_TOKEN" | base64 -w0 2>/dev/null || printf 'x-access-token:%s' "$GH_TOKEN" | base64)"
echo "==> Pushing main to $REPO_URL"
retry 6 git -c http.extraheader="$AUTH" push -u origin main || { echo "Push failed (check the token has 'repo' access to that repository)."; exit 1; }
unset AUTH

# 2. Vercel env + deploy ----------------------------------------------------------
[ -f "$ENV_FILE" ] || { echo "$ENV_FILE not found, skipping Vercel."; exit 0; }
if [ ! -f .vercel/project.json ]; then
  echo "==> Linking Vercel project '$VERCEL_PROJECT'"
  retry 4 $VC link --yes --project "$VERCEL_PROJECT" || { echo "vercel link failed (run '$VC login' first)."; exit 1; }
fi

echo "==> Loading $ENV_FILE into Vercel production (empty values skipped)"
ENV_FILE="$ENV_FILE" VC="$VC" python3 - <<'PY'
import os, re, shlex, subprocess, sys, time
vc = shlex.split(os.environ["VC"])
skip = re.compile(r"^(VERCEL_|NX_|TURBO_)")
done = failed = 0
for line in open(os.environ["ENV_FILE"], encoding="utf8"):
    line = line.strip()
    if not line or line.startswith("#") or "=" not in line:
        continue
    key, val = line.split("=", 1)
    key = key.strip()
    if len(val) >= 2 and val[0] == val[-1] and val[0] in "\"'":
        val = val[1:-1]
    if not val or skip.match(key):
        continue
    ok = False
    for attempt in range(1, 5):
        r = subprocess.run(vc + ["env", "add", key, "production", "--force"], input=val.encode(), capture_output=True)
        if r.returncode == 0:
            ok = True
            break
        time.sleep(attempt * 4)
    print(("  ok     " if ok else "  FAILED ") + key)
    done += ok
    failed += not ok
print(f"{done} set, {failed} failed")
sys.exit(1 if failed else 0)
PY
[ $? -eq 0 ] || echo "Some variables failed; re-run the script."

echo "==> Deploying to production"
retry 3 $VC deploy --prod --yes || { echo "Deploy failed; re-run the script."; exit 1; }
echo "Done."
