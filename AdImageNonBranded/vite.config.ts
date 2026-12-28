import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The OpenCV build is copied to public/vendor/opencv-<version>.js by scripts/copy-opencv.mjs.
const opencvVersion: string = JSON.parse(
  readFileSync(new URL('./node_modules/@techstark/opencv-js/package.json', import.meta.url), 'utf8'),
).version.split('-')[0]

// Served from https://<site>/AdImageNonBranded/ (S3 prefix), so assets must use that base path.
export default defineConfig({
  base: '/AdImageNonBranded/',
  plugins: [react()],
  define: { __OPENCV_FILE__: JSON.stringify(`opencv-${opencvVersion}.js`) },
})
