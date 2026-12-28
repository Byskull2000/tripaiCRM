# Shared deployment settings for both apps. Dot-source it:  . "$PSScriptRoot\deploy.config.ps1"
# Credentials are never stored here: they come from your AWS CLI profile or environment variables.

$Bucket   = 'tripai-mei-group-demo'
$Region   = 'us-east-1'
$SiteUrl  = "http://$Bucket.s3-website-$Region.amazonaws.com"
$ImageAppPrefix = 'AdImageNonBranded'

# Finds the AWS CLI: first on PATH, then the default per-user install location.
function Get-AwsCli {
  $cmd = Get-Command aws -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  $fallback = Join-Path $env:LOCALAPPDATA 'Programs\Amazon\AWSCLIV2\aws.exe'
  if (Test-Path $fallback) { return $fallback }
  throw 'AWS CLI not found. Install it (winget install Amazon.AWSCLI) and try again.'
}

# Runs an AWS CLI command and stops the script if it fails (native commands do not honour $ErrorActionPreference).
function Invoke-Aws {
  param([Parameter(ValueFromRemainingArguments)] $Arguments)
  $out = & $script:AwsCli @Arguments 2>&1
  if ($LASTEXITCODE -ne 0) { throw "aws $($Arguments[0]) $($Arguments[1]) failed (exit $LASTEXITCODE): $($out | Out-String)" }
  return ($out | Out-String)
}

$script:AwsCli = Get-AwsCli
