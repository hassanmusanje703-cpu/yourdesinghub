<#
Interactive publish script for YOUR DESIGN LAB
- Initializes git (if needed)
- Creates branch `site`
- Commits current files
- If `gh` (GitHub CLI) is available: creates a public repo and pushes, then opens a PR to `main`
- Otherwise it prints the exact `git remote add` and `git push` commands to run after creating a repo on GitHub

Usage: Open PowerShell in project root and run:
  ./scripts/publish.ps1
#>

set -e

function Ensure-Command($cmd) {
  $which = (Get-Command $cmd -ErrorAction SilentlyContinue)
  return $which -ne $null
}

if (-not (Ensure-Command git)) {
  Write-Error "Git not found on PATH. Install Git for Windows and choose 'Use Git from the command line' then restart PowerShell."; exit 1
}

# Ask for user info (show current settings as defaults)
$currName = git config --global user.name 2>$null
$currEmail = git config --global user.email 2>$null

if (-not $currName) { $enterName = Read-Host "Git user.name not set. Enter your name (will set globally)"; if ($enterName) { git config --global user.name "$enterName" } }
if (-not $currEmail) { $enterEmail = Read-Host "Git user.email not set. Enter your email (will set globally)"; if ($enterEmail) { git config --global user.email "$enterEmail" } }

# Ensure we're in the project root (script should be run from the project folder)
$pwdPath = (Get-Location).Path
Write-Host "Working from: $pwdPath"

# Initialize git repo if not already
$insideRepo = $false
try { $insideRepo = (git rev-parse --is-inside-work-tree 2>$null) -eq 'true' } catch { $insideRepo = $false }
if (-not $insideRepo) {
  Write-Host "Initializing git repository..."
  git init
}

# Create and switch to site branch
Write-Host "Creating and switching to branch 'site'..."
try { git checkout -b site } catch { git checkout site }

# Commit changes
Write-Host "Staging files and committing..."
git add .
try { git commit -m "chore: initial site content and GitHub Pages workflow" } catch { Write-Host "(Nothing to commit or commit failed)" }

# Check for gh
if (Ensure-Command gh) {
  Write-Host "GitHub CLI found — creating GitHub repository and pushing..."
  $defaultName = Read-Host "Repo name (default: your-design-lab-site)"
  if (-not $defaultName) { $defaultName = "your-design-lab-site" }

  gh repo create $defaultName --public --source=. --remote=origin --push --confirm

  Write-Host "Opening Pull Request from site -> main..."
  gh pr create --base main --head site --title "chore: add site" --body "Initial site content and GitHub Pages workflow" --fill

  Write-Host "Done — repository created and PR opened (or created)."
  Write-Host "Open the PR page in your browser to merge when ready."
} else {
  Write-Host "GitHub CLI (gh) not found. To complete publishing, follow these steps:";
  Write-Host "1. Create a new public repository named 'your-design-lab-site' on GitHub.
2. Then run these commands in your terminal:
    git remote add origin https://github.com/<your-username>/your-design-lab-site.git
    git push -u origin site

3. Open a Pull Request from 'site' to 'main' on GitHub and merge it to trigger the Pages workflow."
}

Write-Host "Script finished."