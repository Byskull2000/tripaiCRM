# TripAI Automotive Sales Intelligence (MVP)

Demo for MEI Group. Two separate front-end apps in one folder. All data is synthetic; integrations (NEO CONNECT, CDK, Meta, Amazon Connect, ActivTrak and others) are mocked. There is no backend.

| App | Folder | Live URL |
|---|---|---|
| Manager dashboard for Jose Gonzalez | `/` (this folder) | http://tripai-mei-group-demo.s3-website-us-east-1.amazonaws.com/ |
| Ad Image Studio (removes MEI branding from photos) | `AdImageNonBranded/` | http://tripai-mei-group-demo.s3-website-us-east-1.amazonaws.com/AdImageNonBranded |

## Requirements
- Node.js 20 or newer (built with Node 26), npm
- For deployment only: AWS CLI v2 and credentials for the S3 bucket

## Run locally

Main app:
```
npm install
npm run dev          # http://localhost:5173
npm run build        # type check + production build into dist/
```

Ad Image Studio:
```
cd AdImageNonBranded
npm install
npm run dev          # http://localhost:5173/AdImageNonBranded/
npm run build
```
`npm run dev` and `npm run build` copy the OpenCV.js engine from `node_modules` into `public/vendor/` automatically (`scripts/copy-opencv.mjs`). That folder is generated and not part of the source.

## Project layout
- `src/data/mockData.ts`: all demo data, generated from a fixed seed; KPIs are calculated from it.
- `src/views/`: one file per screen. `src/components/`: header, sidebar, navigation, live demo, shared UI.
- `AdImageNonBranded/src/lib/pipeline.ts`: OpenCV branding removal (wall logo, turntable lettering, brush refinement, inpainting).
- `AdImageNonBranded/lambda/index.mjs`: AWS Lambda proxy for Stability AI (Step 2). Not deployed yet.
- `deploy.config.ps1`, `deploy.ps1`: shared settings and main-app deploy to S3.
- `CODE_REVIEW.md`: code review with findings and the fix list.

## Deployment
Both apps are static sites in the S3 bucket `tripai-mei-group-demo` (us-east-1). The main app's `deploy.ps1` excludes `AdImageNonBranded/` so it does not delete the image app. AWS credentials are never stored in files; use your own AWS CLI profile (not the root account).

## Status of this handoff (read first)
A code cleanup based on `CODE_REVIEW.md` was in progress when this copy was made.

Done:
- Main app review fixes (data consistency, AI Assistant XSS, Team Performance sorting bug, error boundary, user storage validation, local dates, mobile layout, dialogs, dead buttons, template leftovers). Type check and lint pass.
- Ad Image Studio: race conditions and memory leaks, image size limits, access code kept in memory only, HTTPS-only Stability endpoint, faster pipeline (results verified identical on 7 real studio photos), hardened Lambda code, versioned OpenCV file.

Not done yet:
- `AdImageNonBranded/deploy.ps1` still uploads `public/vendor/opencv.js`; the file is now `opencv-<version>.js`. Update it (and use `deploy.config.ps1`) before deploying the image app.
- `AdImageNonBranded/setup-stability.ps1` still needs: a long random access code, temp-file cleanup in try/finally, reserved concurrency, and localhost CORS only in a dev mode (see CODE_REVIEW.md F-03, F-10, F-15).
- None of these changes are deployed; the live site runs the previous version.
- Infrastructure items needing the owner's approval: HTTPS via CloudFront (F-02) and replacing the root AWS key with a limited IAM user (F-01).
