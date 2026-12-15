#!/usr/bin/env bash
# One-off: create the public GitHub repo and push. Run on your Mac:
#   bash ~/Code/russelnickson/russel.in/scripts/init-repo.sh
set -euo pipefail
cd "$(dirname "$0")/.."
gh auth status >/dev/null
[ -d .git ] || git init -q -b main
git add -A
git commit -q -m "russel.in: basic setup (brief, sign-off log, proposed architecture, repo standards)" || true
if gh repo view russelnickson/russel.in >/dev/null 2>&1; then
  git remote get-url origin >/dev/null 2>&1 || git remote add origin https://github.com/russelnickson/russel.in.git
  git push -u origin main
else
  gh repo create russelnickson/russel.in --public --description "Russel Nickson's lab of live LLM apps" --source . --remote origin --push
fi
# Link to your "Nick" project board if it exists (safe to fail)
num=$(gh project list --owner russelnickson --format json --jq '.projects[] | select(.title=="Nick") | .number' 2>/dev/null | head -1 || true)
[ -n "${num:-}" ] && gh project link "$num" --owner russelnickson --repo russelnickson/russel.in >/dev/null 2>&1 && echo "linked to board Nick" || true
echo "Done: https://github.com/russelnickson/russel.in"
