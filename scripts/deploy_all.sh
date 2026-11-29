# Obtain token from gh CLI
TOKEN=$(gh auth token)

set -euo pipefail

# Directory paths
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ASSETS_REPO="avr-boop/wortschatz-assets"
PRO_REPO="avr-boop/wortschatz-pro"
ASSETS_DIR="$PROJECT_ROOT/../wortschatz-assets"

# Ensure assets repo exists (initialize if missing)
if [ -d "$ASSETS_DIR/.git" ]; then
  echo "Assets repo already initialized."
else
  echo "Initializing assets repo..."
  mkdir -p "$ASSETS_DIR"
  cd "$ASSETS_DIR"
  git init -b main
  git remote add origin "https://avr-boop:${GH_TOKEN}@github.com/$ASSETS_REPO.git"
  # Initial empty commit
  touch .gitkeep
  git add .gitkeep
  git commit -m "Initial commit"
  git push -u origin main || true
  cd "$PROJECT_ROOT"
fi

# 1. Run all vocabulary generators
echo "Running vocabulary generators..."
for script in gen_trennbare.py gen_untrennbare.py gen_nomen.py gen_adjektive.py gen_adverbien.py gen_andere.py; do
  python3 "$PROJECT_ROOT/scripts/$script"
done

# 2. Validate dataset
python3 "$PROJECT_ROOT/scripts/validate_dataset.py"

# 3. Generate SVG assets
python3 "$PROJECT_ROOT/scripts/generate_svgs.py"

# 4. Authenticate GitHub CLI (assumes GH_TOKEN env var is set)
if command -v gh > /dev/null 2>&1; then
  echo "Authenticating with GitHub CLI..."
  gh auth status || gh auth login --with-token <<< "$GH_TOKEN"
else
  echo "gh CLI not installed; skipping authentication."
fi

# 5. Push assets repo
echo "Pushing assets to $ASSETS_REPO..."
cd "$ASSETS_DIR"
git add .
git commit -m "Update SVG assets $(date -u +'%Y-%m-%dT%H:%M:%SZ')" || echo "No changes to commit."
# Reset remote URL to clean form after push
git remote set-url origin "https://github.com/$ASSETS_REPO.git"
git push origin main

# 6. Push site repo (GitHub Pages)
echo "Pushing site to $PRO_REPO..."
cd "$PROJECT_ROOT"
git add .
git commit -m "Deploy update $(date -u +'%Y-%m-%dT%H:%M:%SZ')" || echo "No changes to commit."
git push origin main

# 7. Verify URLs (sample SVG and app)
SAMPLE_SVG=$(ls "$ASSETS_DIR/svgs" | head -n 1 || true)
if [ -n "$SAMPLE_SVG" ]; then
  ASSET_URL="https://avr-boop.github.io/wortschatz-assets/svgs/$SAMPLE_SVG"
  echo "Verifying asset URL: $ASSET_URL"
  curl -f -s "$ASSET_URL" > /dev/null && echo "Asset URL reachable."
else
  echo "No SVG files found to verify."
fi
APP_URL="https://avr-boop.github.io/wortschatz-pro/"
echo "Verifying app URL: $APP_URL"
curl -f -s "$APP_URL" > /dev/null && echo "App URL reachable."

# 8. Cleanup local assets directory
echo "Cleaning up local assets directory..."
rm -rf "$ASSETS_DIR"

echo "Deployment complete."
