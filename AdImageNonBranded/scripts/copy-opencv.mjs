// Copies the pinned OpenCV.js build from node_modules into public/vendor/ with its version in the
// file name, so a new version gets a new URL (no stale browser cache) and the 10 MB file is not
// kept in the source tree. Runs automatically before `dev` and `build`.
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkgDir = join(root, 'node_modules', '@techstark', 'opencv-js');
const version = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8')).version.split('-')[0];
const outDir = join(root, 'public', 'vendor');
const name = `opencv-${version}.js`;

mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) if (f.startsWith('opencv') && f !== name) rmSync(join(outDir, f));
copyFileSync(join(pkgDir, 'dist', 'opencv.js'), join(outDir, name));
console.log(`OpenCV ${version} -> public/vendor/${name}`);
