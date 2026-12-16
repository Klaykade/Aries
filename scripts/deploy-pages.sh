#!/usr/bin/env bash
# Build the site for GitHub Pages and push the built files to the gh-pages branch.
# Vercel is not touched: it keeps building from the normal (root) base.
set -euo pipefail

cd "$(dirname "$0")/.."

REMOTE="${GH_PAGES_REMOTE:-origin}"
BASE="${GH_PAGES_BASE:-/Aries/}"
SITE_URL="${GH_PAGES_URL:-https://klaykade.github.io/Aries}"

# Optional: use GITHUB_TOKEN from the environment or from .env.local (gitignored).
if [ -z "${GITHUB_TOKEN:-}" ] && [ -f .env.local ]; then
  GITHUB_TOKEN="$(awk -F= '/^GITHUB_TOKEN=/{sub(/^GITHUB_TOKEN=/,""); gsub(/["\047]/,""); print; exit}' .env.local)"
fi
git_auth=()
if [ -n "${GITHUB_TOKEN:-}" ]; then
  export GITHUB_TOKEN
  git_auth=(-c 'credential.helper=!f() { echo username=x-access-token; echo "password=$GITHUB_TOKEN"; }; f')
fi

echo "==> Building for GitHub Pages (base: $BASE, url: $SITE_URL)"
VITE_BASE="$BASE" VITE_APP_URL="$SITE_URL" npm run build
touch dist/.nojekyll

echo "==> Updating the gh-pages branch"
tmp="$(mktemp -d)"
cleanup() {
  git worktree remove --force "$tmp" >/dev/null 2>&1 || rm -rf "$tmp"
}
trap cleanup EXIT

if GIT_TERMINAL_PROMPT=0 git "${git_auth[@]}" fetch "$REMOTE" gh-pages >/dev/null 2>&1; then
  git worktree add --force -B gh-pages "$tmp" FETCH_HEAD >/dev/null
else
  # First deploy: start gh-pages as a branch with no history.
  git worktree add --force --detach "$tmp" HEAD >/dev/null
  git -C "$tmp" checkout --orphan gh-pages >/dev/null 2>&1
fi

find "$tmp" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -R dist/. "$tmp"/
touch "$tmp/.nojekyll"
git -C "$tmp" add -A

if git -C "$tmp" diff --cached --quiet; then
  echo "No changes to deploy."
  exit 0
fi

git -C "$tmp" commit -m "Deploy GitHub Pages build for The Warlord Armory" >/dev/null
GIT_TERMINAL_PROMPT=0 git "${git_auth[@]}" -C "$tmp" push "$REMOTE" gh-pages

echo "==> Done. Live at $SITE_URL/ (GitHub Pages can take a minute to update)"
