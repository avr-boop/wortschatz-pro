# PowerShell deployment script for WortSchatz Pro
# This script mirrors deploy_all.sh for Windows environments.
# It runs all vocab generators, validates the dataset, generates SVG assets,
# authenticates with GitHub CLI (gh), pushes both the assets and site repos,
# verifies URLs, and cleans up the temporary assets directory.

$ErrorActionPreference = 'Stop'

# Resolve project root (directory containing this script's parent folder)
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$AssetsRepo = 'avr-boop/wortschatz-assets'
$ProRepo = 'avr-boop/wortschatz-pro'

Write-Host "Running vocabulary generators..."
$genScripts = @('gen_trennbare.py','gen_untrennbare.py','gen_nomen.py','gen_adjektive.py','gen_adverbien.py','gen_andere.py')
foreach ($script in $genScripts) {
    python "$ProjectRoot\scripts\$script"
}

Write-Host "Validating dataset..."
python "$ProjectRoot\scripts\validate_dataset.py"

Write-Host "Generating SVG assets..."
python "$ProjectRoot\scripts\generate_svgs.py"

# GitHub CLI authentication (requires GH_TOKEN env variable)
if (Get-Command gh -ErrorAction SilentlyContinue) {
    Write-Host "Authenticating with GitHub CLI..."
    try {
        gh auth status | Out-Null
    } catch {
        if ($env:GH_TOKEN) {
            $env:GH_TOKEN | gh auth login --with-token
        } else {
            Write-Warning "GH_TOKEN not set; cannot authenticate automatically."
        }
    }
} else {
    Write-Warning "GitHub CLI (gh) not installed; skipping authentication."
}

# Push assets repo
Write-Host "Pushing assets to $AssetsRepo..."
Set-Location "$ProjectRoot\..\wortschatz-assets"
git add .
if (git commit -m "Update SVG assets $(Get-Date -Format 'yyyy-MM-ddTHH:mm:ssZ')" ) {
    git push origin main
} else {
    Write-Host "No changes to commit in assets repo."
}

# Push site repo (GitHub Pages)
Write-Host "Pushing site to $ProRepo..."
Set-Location $ProjectRoot
git add .
if (git commit -m "Deploy update $(Get-Date -Format 'yyyy-MM-ddTHH:mm:ssZ')" ) {
    git push origin main
} else {
    Write-Host "No changes to commit in site repo."
}

# Verify URLs
$AssetUrl = "https://avr-boop.github.io/wortschatz-assets/svgs/$(Get-ChildItem -Path "$ProjectRoot\..\wortschatz-assets\svgs" | Select-Object -First 1).Name"
$AppUrl = "https://avr-boop.github.io/wortschatz-pro/"
Write-Host "Verifying asset URL: $AssetUrl"
try { Invoke-WebRequest -Uri $AssetUrl -UseBasicParsing | Out-Null; Write-Host "Asset URL reachable." } catch { Write-Warning "Asset URL not reachable." }
Write-Host "Verifying app URL: $AppUrl"
try { Invoke-WebRequest -Uri $AppUrl -UseBasicParsing | Out-Null; Write-Host "App URL reachable." } catch { Write-Warning "App URL not reachable." }

# Cleanup local assets directory
Write-Host "Cleaning up local assets directory..."
Remove-Item -Recurse -Force "$ProjectRoot\..\wortschatz-assets"

Write-Host "Deployment complete."
