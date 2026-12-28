# Deploys the main TripAI app to the root of the S3 bucket.
# The --exclude keeps the separate Ad Image Studio (AdImageNonBranded/) from being deleted by --delete.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
. "$PSScriptRoot\deploy.config.ps1"

npm run build
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }

# Hashed build files (assets/*) never change, so they can be cached for a year.
Invoke-Aws s3 sync dist/assets "s3://$Bucket/assets" --delete --cache-control 'max-age=31536000,immutable' --only-show-errors | Out-Null
# Everything else at the root (favicon, index.html) keeps its name between releases, so browsers must re-check it.
Invoke-Aws s3 sync dist "s3://$Bucket" --delete --exclude 'assets/*' --exclude "$ImageAppPrefix/*" --exclude 'index.html' --cache-control 'max-age=300' --only-show-errors | Out-Null
Invoke-Aws s3 cp dist/index.html "s3://$Bucket/index.html" --content-type 'text/html' --cache-control 'no-cache' --only-show-errors | Out-Null

Write-Output "Deployed: $SiteUrl/"
