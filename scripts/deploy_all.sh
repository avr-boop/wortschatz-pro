#!/usr/bin/env bash
set -euo pipefail

# Directory paths
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ASSETS_REPO="avr-boop/wortschatz-assets"
PRO_REPO="avr-boop/wortschatz-pro"

# 1. Run all vocab generators
echo "Running vocabulary generators..."
for script in gen_trennbare.py gen_untrennbare.py gen_nomen.py gen_adjektive.py gen_adverbien.py gen_andere.py; do
  python3 "$PROJECT_ROOT/scripts/$script"
done

# 2. Validate dataset
python3 "$PROJECT_ROOT/scripts/validate_dataset.py"

# 3. Generate SVG assets
python3 "$PROJECT_ROOT/scripts/generate_svgs.py"

# 4. Authenticate GitHub CLI (assumes GH_TOKEN env var is set)
if command -v gh >/dev/null 2>&1; then
  echo "Authenticating with GitHub CLI..."
  gh auth status || gh auth login --with-token <<< "$GH_TOKEN"
else
  echo "gh CLI not installed; skipping authentication."
fi

# 5. Push assets repo
echo "Pushing assets to $ASSETS_REPO..."
cd "$PROJECT_ROOT/../wortschatz-assets"
git add .
git commit -m "Update SVG assets $(date -u +'%%Y-%%m-%%dT%%H:%%M:%%SZ')" || echo "No changes to commit."
git push origin main

# 6. Push site repo (GitHub Pages)
echo "Pushing site to $PRO_REPO..."
cd "$PROJECT_ROOT"
git add .
git commit -m "Deploy update $(date -u +'%%Y-%%m-%%dT%%H:%%M:%%SZ')" || echo "No changes to commit."
git push origin main

# 7. Verify URLs
ASSET_URL="https://avr-boop.github.io/wortschatz-assets/svgs/$(ls "$PROJECT_ROOT/../wortschatz-assets/svgs" | head -n 1)"
APP_URL="https://avr-boop.github.io/wortschatz-pro/"
echo "Verifying asset URL: $ASSET_URL"
curl -f -s "$ASSET_URL" >/dev/null && echo "Asset URL reachable."

echo "Verifying app URL: $APP_URL"
curl -f -s "$APP_URL" >/dev/null && echo "App URL reachable."

# 8. Cleanup generated assets directory
echo "Cleaning up local assets directory..."
rm -rf "$PROJECT_ROOT/../wortschatz-assets"

echo "Deployment complete."
