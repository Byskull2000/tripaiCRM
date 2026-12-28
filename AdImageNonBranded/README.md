# TripAI Ad Image Studio (Non-Branded)

Live: http://tripai-mei-group-demo.s3-website-us-east-1.amazonaws.com/AdImageNonBranded

Removes MEI branding from up to 4 vehicle photos. Original files are never changed.

1. **Step 1, OpenCV (works now).** Runs in the browser and nothing is uploaded. Finds the wall logo automatically
   (thin high-contrast strokes in the top centre) and fills it with OpenCV inpainting (Telea).
   It also finds the turntable lettering ("MEI AUTO FINANCE  Family-Owned Since 1992") and removes only the letters,
   keeping the ring, its edges and the centre. Wheel spokes and tile lines are ignored. For anything missed, press
   **Mark branding** and paint over it. "Snap to text strokes" keeps only the text under the brush.
2. **Step 2, Stability AI (off until connected).** Sends the original image and the Step 1 mask to Stability's
   Erase endpoint through the Lambda in `lambda/index.mjs`, which keeps the API key out of the browser.

## Turning on Step 2
1. Get a Stability AI API key (platform.stability.ai).
2. ` $env:STABILITY_API_KEY = 'sk-...'; ./setup-stability.ps1 ` creates the Lambda, its Function URL and an access code,
   and writes the URL into `public/config.json`.
3. Run `./deploy.ps1`. Share the printed access code with the people who use Step 2.

## Deploy
`./deploy.ps1` builds and uploads to `s3://tripai-mei-group-demo/AdImageNonBranded/`.
The main app's `../deploy.ps1` excludes this folder so the two apps don't overwrite each other.

OpenCV.js (`public/vendor/opencv.js`, from @techstark/opencv-js 4.10) is Apache-2.0 licensed.
