# One-time setup: deploys the Stability AI proxy (AWS Lambda + Function URL) and turns on Step 2 in the app.
#
# Usage (PowerShell):
#   $env:STABILITY_API_KEY = 'sk-...'      # from platform.stability.ai, never commit this
#   ./setup-stability.ps1
#
# Re-running is safe: it updates the code and key of the existing function.
# AWS credentials come from your AWS CLI profile or environment variables.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$aws = "$env:LOCALAPPDATA\Programs\Amazon\AWSCLIV2\aws.exe"
$region = 'us-east-1'
$fn = 'tripai-adimage-stability'
$role = 'tripai-adimage-stability-role'
$siteOrigin = 'http://tripai-mei-group-demo.s3-website-us-east-1.amazonaws.com'

if (-not $env:STABILITY_API_KEY) { throw 'Set $env:STABILITY_API_KEY first.' }

function Invoke-Aws { param([Parameter(ValueFromRemainingArguments)] $a)
  $out = & $aws @a --region $region 2>&1
  if ($LASTEXITCODE -ne 0) { throw "aws $($a[0]) $($a[1]) failed: $out" }
  return ($out | Out-String)
}

# Access code: reuse the existing one when updating, otherwise generate a new one.
$existing = & $aws lambda get-function-configuration --function-name $fn --region $region --query 'Environment.Variables.ACCESS_CODE' --output text 2>$null
$accessCode = if ($LASTEXITCODE -eq 0 -and $existing -and $existing -ne 'None') { $existing.Trim() } else {
  -join ((48..57) + (65..90) | Get-Random -Count 8 | ForEach-Object { [char]$_ })
}

# 1. Execution role (CloudWatch logs only, nothing else).
$trust = Join-Path $env:TEMP 'adimg-trust.json'
'{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}' | Set-Content $trust -Encoding ascii
$roleArn = (& $aws iam get-role --role-name $role --query 'Role.Arn' --output text 2>$null)
if ($LASTEXITCODE -ne 0) {
  $roleArn = (Invoke-Aws iam create-role --role-name $role --assume-role-policy-document "file://$trust" --query 'Role.Arn' --output text).Trim()
  Invoke-Aws iam attach-role-policy --role-name $role --policy-arn 'arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole' | Out-Null
  Write-Output 'Created IAM role; waiting for it to propagate...'
  Start-Sleep -Seconds 12
}
$roleArn = "$roleArn".Trim()
Remove-Item $trust

# 2. Package the function.
$zip = Join-Path $env:TEMP 'adimg-lambda.zip'
if (Test-Path $zip) { Remove-Item $zip }
Compress-Archive -Path 'lambda\index.mjs' -DestinationPath $zip

$envJson = Join-Path $env:TEMP 'adimg-env.json'
@{ Variables = @{ STABILITY_API_KEY = $env:STABILITY_API_KEY; ACCESS_CODE = $accessCode } } | ConvertTo-Json -Compress | Set-Content $envJson -Encoding ascii

# 3. Create or update the function.
& $aws lambda get-function --function-name $fn --region $region *> $null
if ($LASTEXITCODE -ne 0) {
  Invoke-Aws lambda create-function --function-name $fn --runtime nodejs20.x --handler index.handler --role $roleArn `
    --zip-file "fileb://$zip" --timeout 60 --memory-size 512 --environment "file://$envJson" | Out-Null
  Invoke-Aws lambda wait function-active-v2 --function-name $fn | Out-Null
} else {
  Invoke-Aws lambda update-function-code --function-name $fn --zip-file "fileb://$zip" | Out-Null
  Invoke-Aws lambda wait function-updated-v2 --function-name $fn | Out-Null
  Invoke-Aws lambda update-function-configuration --function-name $fn --timeout 60 --memory-size 512 --environment "file://$envJson" | Out-Null
  Invoke-Aws lambda wait function-updated-v2 --function-name $fn | Out-Null
}
Remove-Item $envJson, $zip

# 4. Public HTTPS URL, CORS limited to the app's origin. The access code check happens inside the function.
$cors = "AllowOrigins=$siteOrigin,http://localhost:5173,http://localhost:4173,AllowMethods=POST,AllowHeaders=content-type,x-access-code,MaxAge=3600"
$url = (& $aws lambda get-function-url-config --function-name $fn --region $region --query 'FunctionUrl' --output text 2>$null)
if ($LASTEXITCODE -ne 0) {
  $url = (Invoke-Aws lambda create-function-url-config --function-name $fn --auth-type NONE --cors $cors --query 'FunctionUrl' --output text).Trim()
  Invoke-Aws lambda add-permission --function-name $fn --statement-id public-url --action lambda:InvokeFunctionUrl --principal '*' --function-url-auth-type NONE | Out-Null
  # Newer accounts also require lambda:InvokeFunction for public function URLs.
  & $aws lambda add-permission --function-name $fn --statement-id public-url-invoke --action lambda:InvokeFunction --principal '*' --invoked-via-function-url --region $region *> $null
} else {
  Invoke-Aws lambda update-function-url-config --function-name $fn --cors $cors | Out-Null
}
$url = "$url".Trim()

# 5. Point the app at it.
@{ stabilityEndpoint = $url; requiresAccessCode = $true } | ConvertTo-Json | Set-Content 'public\config.json' -Encoding utf8
Write-Output "Stability proxy URL: $url"
Write-Output "ACCESS CODE (share only with people who should use Step 2): $accessCode"
Write-Output 'Now run ./deploy.ps1 to publish the updated config.'
