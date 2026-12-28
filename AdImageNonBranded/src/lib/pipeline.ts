// Branding-removal pipeline. Pure functions over RGBA pixel buffers, so they run in the browser and in Node tests.
//
// Idea: text and logos are thin, high-contrast strokes sitting on a smooth background (wall, floor).
// Morphological top-hat / black-hat finds thin bright / dark strokes. The result is dilated into a mask
// and filled with OpenCV inpainting (Telea).
import type { CV } from './opencv.ts';

export interface Region { x0: number; y0: number; x1: number; y1: number } // fractions of width/height

/** Where the wall logo normally sits in MEI studio photos: top centre. */
export const WALL_LOGO_REGION: Region = { x0: 0.2, y0: 0.0, x1: 0.8, y1: 0.24 };

const odd = (n: number) => (Math.round(n) % 2 === 0 ? Math.round(n) + 1 : Math.round(n));
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

type Mats = { delete(): void }[];
function done(mats: Mats) { for (const m of mats) { try { m.delete(); } catch { /* already freed */ } } }

function toRgbaMat(cv: CV, rgba: Uint8ClampedArray, w: number, h: number) {
  const m = new cv.Mat(h, w, cv.CV_8UC4);
  m.data.set(rgba);
  return m;
}

/** Pixel rectangle, end-exclusive. */
interface Rect { x0: number; y0: number; x1: number; y1: number }

function cropRgba(rgba: Uint8ClampedArray, w: number, r: Rect): Uint8ClampedArray {
  const cw = r.x1 - r.x0, ch = r.y1 - r.y0;
  const out = new Uint8ClampedArray(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    const from = ((r.y0 + y) * w + r.x0) * 4;
    out.set(rgba.subarray(from, from + cw * 4), y * cw * 4);
  }
  return out;
}

/**
 * 255 wherever the pixel looks like a thin text/logo stroke, else 0. Returns a full-size (w*h) mask.
 * With `roi`, only that rectangle is analysed (plus a margin of one kernel, so results match a full-image
 * run); everything outside it is 0. The kernel size always follows the full image size.
 */
export function textStrokeMask(cv: CV, rgba: Uint8ClampedArray, w: number, h: number, threshold = 22, roi?: Rect): Uint8Array {
  const k = odd(clamp(Math.max(w, h) * 0.02, 9, 41));
  const area: Rect = roi
    ? { x0: Math.max(0, roi.x0 - k), y0: Math.max(0, roi.y0 - k), x1: Math.min(w, roi.x1 + k), y1: Math.min(h, roi.y1 + k) }
    : { x0: 0, y0: 0, x1: w, y1: h };
  const cw = area.x1 - area.x0, ch = area.y1 - area.y0;
  const out = new Uint8Array(w * h);
  if (cw <= 0 || ch <= 0) return out;
  const mats: Mats = [];
  try {
    const src = toRgbaMat(cv, roi ? cropRgba(rgba, w, area) : rgba, cw, ch); mats.push(src);
    const gray = new cv.Mat(); mats.push(gray);
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);

    const kernel = cv.getStructuringElement(cv.MORPH_ELLIPSE, new cv.Size(k, k)); mats.push(kernel);
    const dark = new cv.Mat(); mats.push(dark);
    const bright = new cv.Mat(); mats.push(bright);
    cv.morphologyEx(gray, dark, cv.MORPH_BLACKHAT, kernel);   // dark thin strokes on light background
    cv.morphologyEx(gray, bright, cv.MORPH_TOPHAT, kernel);   // light thin strokes on dark background
    const diff = new cv.Mat(); mats.push(diff);
    cv.max(dark, bright, diff);

    const bin = new cv.Mat(); mats.push(bin);
    cv.threshold(diff, bin, threshold, 255, cv.THRESH_BINARY);
    const b: Uint8Array = bin.data;
    if (!roi) { out.set(b); return out; }
    const keep: Rect = { x0: Math.max(0, roi.x0), y0: Math.max(0, roi.y0), x1: Math.min(w, roi.x1), y1: Math.min(h, roi.y1) };
    for (let y = keep.y0; y < keep.y1; y++) {
      const row = (y - area.y0) * cw - area.x0;
      for (let x = keep.x0; x < keep.x1; x++) out[y * w + x] = b[row + x];
    }
    return out;
  } finally { done(mats); }
}
function dilate(cv: CV, mask: Uint8Array, w: number, h: number, radius: number): Uint8Array {
  if (radius <= 0) return mask;
  const mats: Mats = [];
  try {
    const m = new cv.Mat(h, w, cv.CV_8UC1); mats.push(m); m.data.set(mask);
    const kernel = cv.getStructuringElement(cv.MORPH_ELLIPSE, new cv.Size(radius * 2 + 1, radius * 2 + 1)); mats.push(kernel);
    const out = new cv.Mat(); mats.push(out);
    cv.dilate(m, out, kernel);
    return new Uint8Array(out.data);
  } finally { done(mats); }
}

function close(cv: CV, mask: Uint8Array, w: number, h: number, kw: number, kh: number): Uint8Array {
  const mats: Mats = [];
  try {
    const m = new cv.Mat(h, w, cv.CV_8UC1); mats.push(m); m.data.set(mask);
    const kernel = cv.getStructuringElement(cv.MORPH_RECT, new cv.Size(kw, kh)); mats.push(kernel);
    const out = new cv.Mat(); mats.push(out);
    cv.morphologyEx(m, out, cv.MORPH_CLOSE, kernel);
    return new Uint8Array(out.data);
  } finally { done(mats); }
}

export function maskCoverage(mask: Uint8Array): number {
  let n = 0; for (let i = 0; i < mask.length; i++) if (mask[i]) n++;
  return n;
}

/** Turntable lettering only appears in the lower part of MEI studio photos. */
export const TURNTABLE_TOP = 0.5;

/** Above this many letter-like shapes the photo is not a studio shot; skip rather than stall. */
const MAX_CANDIDATES = 1500;

export interface TurntableResult { mask: Uint8Array; letters: number }


interface Box { id: number; cx: number; cy: number; bh: number }

/**
 * Group letters into clusters (single linkage, gap < 3 letter heights) and keep the clusters that look like the
 * turntable lettering: at least 5 letters, low in the frame, and spread out sideways. Letters found on the car
 * (badges, door seams, wheel spokes) form small or high clusters and are dropped.
 */
function mainTextChain(letters: Box[], median: number, w: number, h: number): Box[] {
  const parent = letters.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  for (let i = 0; i < letters.length; i++) {
    for (let j = i + 1; j < letters.length; j++) {
      if (Math.hypot(letters[i].cx - letters[j].cx, letters[i].cy - letters[j].cy) < 3 * median) parent[find(i)] = find(j);
    }
  }
  const groups = new Map<number, Box[]>();
  letters.forEach((l, i) => { const r = find(i); (groups.get(r) ?? groups.set(r, []).get(r)!).push(l); });
  const out: Box[] = [];
  for (const g of groups.values()) {
    if (g.length < 5) continue;
    const meanY = g.reduce((s, l) => s + l.cy, 0) / g.length;
    const xs = g.map(l => l.cx);
    const spread = Math.max(...xs) - Math.min(...xs);
    if (meanY < 0.64 * h) continue;
    if (spread < Math.max(6 * median, 0.08 * w)) continue;
    out.push(...g);
  }
  return out;
}

interface RingLine { cx: number; cy: number; a: number; b: number; dist(x: number, y: number): number }

/**
 * Fit the text line of the turntable as the lower half of a level ellipse.
 * The horizontal centre and half-width are searched in a narrow range (the turntable fills the frame width the
 * same way in every studio shot). For each, the vertical centre cy and depth b follow from a linear least-squares
 * fit, y = cy + b * sqrt(1 - ((x - cx) / a)^2), with two rounds of dropping outliers. Best median residual wins.
 */
function fitRingTextLine(pts: Box[], median: number, w: number, h: number): RingLine | null {
  if (pts.length < 8) return null;
  let best: { cx: number; a: number; cy: number; b: number; err: number } | null = null;
  for (let fcx = 0.48; fcx <= 0.525; fcx += 0.005) {
    for (let fa = 0.465; fa <= 0.4955; fa += 0.005) {
      const cx = fcx * w, a = fa * w;
      let use = pts.filter(p => Math.abs(p.cx - cx) < a * 0.995);
      let cy = 0, b = 0;
      for (let round = 0; round < 3; round++) {
        if (use.length < 8) break;
        let ss = 0, s = 0, sy = 0, sys = 0; const m = use.length;
        for (const p of use) { const q = Math.sqrt(1 - ((p.cx - cx) / a) ** 2); s += q; ss += q * q; sy += p.cy; sys += p.cy * q; }
        const det = m * ss - s * s;
        if (Math.abs(det) < 1e-6) break;
        cy = (sy * ss - s * sys) / det; b = (m * sys - s * sy) / det;
        const keep = use.filter(p => Math.abs(p.cy - (cy + b * Math.sqrt(1 - ((p.cx - cx) / a) ** 2))) < 1.2 * median);
        if (keep.length === use.length) break;
        use = keep;
      }
      if (use.length < 8 || !(b > 0.06 * h && b < 0.3 * h)) continue;
      const res = use.map(p => Math.abs(p.cy - (cy + b * Math.sqrt(1 - ((p.cx - cx) / a) ** 2)))).sort((x, y) => x - y);
      // favour fits that explain many letters
      const err = res[Math.floor(res.length / 2)] + (2 * median * (pts.length - use.length)) / pts.length;
      if (!best || err < best.err) best = { cx, a, cy, b, err };
    }
  }
  if (!best || best.err > 0.8 * median) return null;
  const { cx, a, cy, b } = best;
  return {
    cx, cy, a, b,
    dist(x, y) {
      const u = x - cx, v = y - cy;
      const f = (u * u) / (a * a) + (v * v) / (b * b) - 1;
      return f / Math.max(1e-6, Math.hypot((2 * u) / (a * a), (2 * v) / (b * b)));
    },
  };
}
/** Median gray of the non-stroke pixels in a frame around a shape: the colour of the surface it is printed on. */
function surroundingBrightness(g: Uint8Array, strokes: Uint8Array, w: number, h: number, left: number, top: number, bw: number, bh: number): number {
  const pad = Math.max(3, Math.round(0.5 * Math.max(bw, bh)));
  const xa = Math.max(0, left - pad), xb = Math.min(w - 1, left + bw + pad);
  const ya = Math.max(0, top - pad), yb = Math.min(h - 1, top + bh + pad);
  const vals: number[] = [];
  const step = Math.max(1, Math.round((xb - xa + yb - ya) / 200));
  for (let y = ya; y <= yb; y += step) {
    for (let x = xa; x <= xb; x += step) {
      if (x >= left && x < left + bw && y >= top && y < top + bh) continue; // only the frame around the shape
      const j = y * w + x;
      if (!strokes[j]) vals.push(g[j]);
    }
  }
  if (!vals.length) return 0;
  vals.sort((p, q) => p - q);
  return vals[vals.length >> 1];
}

export interface TurntableOptions {
  /** Ray length as a multiple of the shape size. */
  rayLen?: number;
  /** Minimum ray length as a fraction of the image's longer side. */
  rayMin?: number;
  /** Gray level below which a pixel counts as tire rubber. */
  darkLevel?: number;
  /** Reject a shape when at least this many of the 8 rays hit rubber. */
  raysToReject?: number;
}

const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([x, y]) => { const l = Math.hypot(x, y); return [x / l, y / l]; });

/**
 * How many of 8 directions from (cx, cy) reach a run of very dark pixels within `len` pixels.
 * Pixels of shape `self` and of other letter-sized marks (`small`) are ignored, so neighbouring letters
 * do not count as tire rubber.
 */
function enclosedByDark(g: Uint8Array, lab: Int32Array, self: number, w: number, h: number, cx: number, cy: number, len: number, level: number, small?: Uint8Array): number {
  let hits = 0;
  for (const [dx, dy] of DIRS) {
    let run = 0;
    for (let s = 2; s <= len; s++) {
      const x = Math.round(cx + dx * s), y = Math.round(cy + dy * s);
      if (x < 0 || y < 0 || x >= w || y >= h) break;
      const j = y * w + x;
      if (g[j] < level && lab[j] !== self && !(small && small[lab[j]])) { if (++run >= 3) { hits++; break; } } else run = 0;
    }
  }
  return hits;
}

/**
 * Auto-detect the "MEI AUTO FINANCE  Family-Owned Since 1992" lettering printed on the turntable ring.
 *
 * Dark thin strokes (black-hat) in the lower half are split into connected shapes. A shape counts as a letter only if:
 *  - it is letter-sized (not a long tile grout line or the ring's outline),
 *  - it sits on a light background (the ring band, not the red body or the shadow under the car),
 *  - it is not next to tire rubber (so gaps between wheel spokes are left alone),
 *  - it has a similar-sized neighbour in line with it (letters come in rows, stray marks do not).
 * If fewer than 6 letters survive, nothing is removed (photo assumed to have a plain turntable).
 */
export function autoTurntableTextMask(cv: CV, rgba: Uint8ClampedArray, w: number, h: number, opts: TurntableOptions = {}): TurntableResult {
  const rayLen = opts.rayLen ?? 3, rayMin = opts.rayMin ?? 0.05, darkLevel = opts.darkLevel ?? 55, raysToReject = opts.raysToReject ?? 5;
  const empty = (): TurntableResult => ({ mask: new Uint8Array(w * h), letters: 0 });
  const mats: Mats = [];
  try {
    const src = toRgbaMat(cv, rgba, w, h); mats.push(src);
    const gray = new cv.Mat(); mats.push(gray);
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);

    const k = odd(clamp(Math.max(w, h) * 0.025, 11, 51));
    const kernel = cv.getStructuringElement(cv.MORPH_ELLIPSE, new cv.Size(k, k)); mats.push(kernel);
    const background = new cv.Mat(); mats.push(background); // gray with thin dark strokes filled in
    cv.morphologyEx(gray, background, cv.MORPH_CLOSE, kernel);
    const blackhat = new cv.Mat(); mats.push(blackhat);
    cv.subtract(background, gray, blackhat); // same as MORPH_BLACKHAT, without a second closing

    const bin = new cv.Mat(); mats.push(bin);
    cv.threshold(blackhat, bin, 20, 255, cv.THRESH_BINARY);
    const y0 = Math.floor(h * TURNTABLE_TOP);
    bin.data.fill(0, 0, y0 * w);

    const labels = new cv.Mat(); mats.push(labels);
    const stats = new cv.Mat(); mats.push(stats);
    const cents = new cv.Mat(); mats.push(cents);
    const n: number = cv.connectedComponentsWithStats(bin, labels, stats, cents, 8, cv.CV_32S);

    const g: Uint8Array = gray.data, bg: Uint8Array = background.data;
    const st: Int32Array = stats.data32S;
    const lab: Int32Array = labels.data32S;
    const small = new Uint8Array(n);
    for (let i = 1; i < n; i++) if (st[i * 5 + 3] <= h * 0.085 && st[i * 5 + 2] <= w * 0.12) small[i] = 1;
    const minH = h * 0.01, maxH = h * 0.085, maxW = w * 0.09;

    const cand: Box[] = [];
    for (let i = 1; i < n; i++) {
      const left = st[i * 5], top = st[i * 5 + 1], bw = st[i * 5 + 2], bh = st[i * 5 + 3], area = st[i * 5 + 4];
      if (bh < minH || bh > maxH || bw > maxW || area < 12) continue;
      const fill = area / (bw * bh);
      if (fill < 0.08 || fill > 0.9) continue;
      const cx = Math.min(w - 1, Math.round(left + bw / 2)), cy = Math.min(h - 1, Math.round(top + bh / 2));
      if (bg[cy * w + cx] < 120) continue; // not on the light ring band

      // Wheel check: a gap between wheel spokes is enclosed by tire rubber in almost every direction.
      // Turntable lettering has the light ring band beside it and light floor below it.
      if (enclosedByDark(g, lab, i, w, h, cx, cy, Math.round(Math.max(rayMin * Math.max(w, h), rayLen * Math.max(bw, bh))), darkLevel) >= raysToReject) continue;
      cand.push({ id: i, cx, cy, bh });
    }

    if (cand.length > MAX_CANDIDATES) return empty(); // far too cluttered to be a studio turntable shot

    // Keep shapes that have a similar-sized neighbour nearby (letters in a row).
    const keep = new Set<number>();
    for (const a of cand) {
      for (const b of cand) {
        if (a === b) continue;
        const ratio = a.bh / b.bh;
        if (ratio < 0.45 || ratio > 2.2) continue;
        const reach = 2.6 * Math.max(a.bh, b.bh);
        if (Math.abs(a.cx - b.cx) < reach && Math.abs(a.cy - b.cy) < 0.9 * Math.max(a.bh, b.bh)) { keep.add(a.id); break; }
      }
    }
    if (keep.size < 6) return empty();

    const kept = cand.filter(c => keep.has(c.id));
    const heights = kept.map(c => c.bh).sort((p, q) => p - q);
    const median = heights[Math.floor(heights.length / 2)];

    // The lettering is printed on the turntable ring, whose position in the frame is nearly the same in every
    // MEI studio photo. Fit that ring's text line to the confident letters (only height and depth change between
    // shots), then remove dark marks only inside a narrow band along it. This catches whole words whose letters
    // touch ("FINANCE") and the steep text on the sides, and leaves the car, the wheels, the wall line and the
    // ring's own outline alone.
    const anchors = mainTextChain(kept, median, w, h);
    const ring = fitRingTextLine(anchors, median, w, h);
    const strokesAll: Uint8Array = bin.data;
    if (!ring) return empty();
    const tol = 0.8 * median;
    const maxSide = Math.max(w, h);
    const ok = new Int8Array(n); // per shape: 0 unchecked, 1 allowed, -1 rejected
    const raw = new Uint8Array(w * h);
    const yTop = Math.max(y0, Math.floor(ring.cy - 0.25 * ring.b));
    for (let y = yTop; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const j = y * w + x;
        const L = lab[j];
        if (!L || Math.abs(ring.dist(x, y)) > tol) continue;
        if (ok[L] === 0) {
          const left = st[L * 5], top = st[L * 5 + 1], bw = st[L * 5 + 2], bh = st[L * 5 + 3], area = st[L * 5 + 4];
          const cx = Math.min(w - 1, Math.round(left + bw / 2)), cy = Math.min(h - 1, Math.round(top + bh / 2));
          const longThin = (bw > 4 * median && bh < 0.45 * median) || (bh > 4 * median && bw < 0.45 * median)
            || (Math.max(bw, bh) > 2 * median && area / (bw * bh) < 0.08);
          ok[L] = !longThin && bw < 0.3 * w && bh < 0.25 * h && surroundingBrightness(g, strokesAll, w, h, left, top, bw, bh) >= 90 &&
            enclosedByDark(g, lab, L, w, h, cx, cy, Math.round(Math.max(rayMin * maxSide, rayLen * median)), darkLevel, small) < raysToReject ? 1 : -1;
        }
        if (ok[L] === 1) raw[j] = 255;
      }
    }
    return { mask: dilate(cv, raw, w, h, Math.max(2, Math.round(median * 0.18))), letters: keep.size };
  } finally { done(mats); }
}

/** Auto-detect the studio wall logo (top centre). Returns an empty mask if nothing logo-like is found. */
export function autoWallLogoMask(cv: CV, rgba: Uint8ClampedArray, w: number, h: number, region: Region = WALL_LOGO_REGION): Uint8Array {
  const x0 = Math.floor(region.x0 * w), x1 = Math.ceil(region.x1 * w);
  const y0 = Math.floor(region.y0 * h), y1 = Math.ceil(region.y1 * h);
  // Analyse only the logo region (about 7x less work than the whole photo).
  const strokes = textStrokeMask(cv, rgba, w, h, 22, { x0, y0, x1, y1 });
  const inRegion = new Uint8Array(w * h);
  let count = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = y * w + x;
      if (strokes[i]) { inRegion[i] = 255; count++; }
    }
  }
  if (count < w * h * 0.0004) return new Uint8Array(w * h); // nothing there (already non-branded)
  const pad = Math.max(3, Math.round(Math.max(w, h) * 0.006));
  const merged = close(cv, dilate(cv, inRegion, w, h, pad), w, h, odd(pad * 3), odd(pad * 2));
  return merged;
}

/**
 * Turn rough brush strokes into a precise mask. With snap = true only the text-like strokes under the
 * brush are kept (so painting loosely over turntable text does not erase the car).
 */
export function refineBrush(cv: CV, rgba: Uint8ClampedArray, w: number, h: number, brush: Uint8Array, snap: boolean): Uint8Array {
  if (maskCoverage(brush) === 0) return brush;
  if (!snap) return dilate(cv, brush, w, h, 1);
  // Analyse only around the painted area.
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!brush[y * w + x]) continue;
      if (x < x0) x0 = x;
      if (x >= x1) x1 = x + 1;
      if (y < y0) y0 = y;
      if (y >= y1) y1 = y + 1;
    }
  }
  const strokes = textStrokeMask(cv, rgba, w, h, 18, { x0, y0, x1, y1 });
  const pad = Math.max(2, Math.round(Math.max(w, h) * 0.004));
  const out = new Uint8Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = brush[i] && strokes[i] ? 255 : 0;
  return dilate(cv, out, w, h, pad);
}

export function unionMasks(a: Uint8Array, b: Uint8Array): Uint8Array {
  const out = new Uint8Array(a.length);
  for (let i = 0; i < out.length; i++) out[i] = a[i] || b[i] ? 255 : 0;
  return out;
}

/** Fill masked pixels from their surroundings (OpenCV Telea inpainting). */
export function inpaintRgba(cv: CV, rgba: Uint8ClampedArray, w: number, h: number, mask: Uint8Array, radius = 6): Uint8ClampedArray {
  if (maskCoverage(mask) === 0) return new Uint8ClampedArray(rgba);
  const mats: Mats = [];
  try {
    const src = toRgbaMat(cv, rgba, w, h); mats.push(src);
    const rgb = new cv.Mat(); mats.push(rgb);
    cv.cvtColor(src, rgb, cv.COLOR_RGBA2RGB);
    const m = new cv.Mat(h, w, cv.CV_8UC1); mats.push(m); m.data.set(mask);
    const out = new cv.Mat(); mats.push(out);
    cv.inpaint(rgb, m, out, radius, cv.INPAINT_TELEA);
    const outRgba = new cv.Mat(); mats.push(outRgba);
    cv.cvtColor(out, outRgba, cv.COLOR_RGB2RGBA);
    return new Uint8ClampedArray(outRgba.data);
  } finally { done(mats); }
}
