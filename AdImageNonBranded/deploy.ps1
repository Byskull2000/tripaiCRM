# Deploys the Ad Image Studio to s3://tripai-mei-group-demo/AdImageNonBranded/
# Credentials come from your AWS CLI profile or environment variables. Nothing is stored in this file.
$ErrorActionPreference = 'Stop'
$aws = "$env:LOCALAPPDATA\Programs\Amazon\AWSCLIV2\aws.exe"
$bucket = 's3://tripai-mei-group-demo/AdImageNonBranded'
Set-Location $PSScriptRoot

npm run build
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }

# Pre-compress the 10 MB OpenCV engine (S3 website hosting does not compress on the fly).
node -e "const z=require('zlib'),f=require('fs');f.writeFileSync('dist/vendor/opencv.js.gz',z.gzipSync(f.readFileSync('dist/vendor/opencv.js'),{level:9}))"

& $aws s3 sync dist $bucket --delete --exclude 'index.html' --exclude 'config.json' --exclude 'vendor/*' --cache-control 'max-age=31536000,immutable' --only-show-errors
& $aws s3 cp dist/vendor/opencv.js.gz "$bucket/vendor/opencv.js" --content-encoding gzip --content-type 'application/javascript' --cache-control 'max-age=604800' --only-show-errors
& $aws s3 cp dist/config.json "$bucket/config.json" --content-type 'application/json' --cache-control 'no-cache' --only-show-errors
& $aws s3 cp dist/index.html "$bucket/index.html" --content-type 'text/html' --cache-control 'no-cache' --only-show-errors
Write-Output 'Deployed: http://tripai-mei-group-demo.s3-website-us-east-1.amazonaws.com/AdImageNonBranded/'
