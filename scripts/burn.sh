#!/usr/bin/env bash
# Refresh the Claude tokens section and push it. Run it on the computer where you use Claude Code.
set -euo pipefail
cd "$(dirname "$0")/.."
git pull --rebase --quiet
node scripts/claude-tokens.mjs
git add data/claude-tokens.json assets/claude-tokens.svg README.md
git diff --cached --quiet && { echo "Nothing new to push."; exit 0; }
git commit --quiet -m "Update Claude tokens"
git push --quiet
echo "Pushed. Your profile will show it in a minute."
