/** Working size cap. Output images are at most this many pixels on the longer side. */
export const MAX_SIDE = 2048;
/** Refuse images larger than this before decoding (a tiny file can still decode to gigabytes). */
export const MAX_MEGAPIXELS = 100;

export interface Decoded {
  w: number;
  h: number;
  /** Size of the uploaded file in pixels, before any downscaling. */
  origW: number;
  origH: number;
  rgba: Uint8ClampedArray<ArrayBuffer>;
}

/** Read width and height from a PNG, JPEG or WebP header without decoding the image. */
export async function readImageSize(file: Blob): Promise<{ w: number; h: number } | null> {
  const b = new DataView(await file.slice(0, 256 * 1024).arrayBuffer());
  const len = b.byteLength;
  // PNG: signature, then IHDR width/height at bytes 16..23
  if (len >= 24 && b.getUint32(0) === 0x89504e47) return { w: b.getUint32(16), h: b.getUint32(20) };
  // JPEG: walk the segments until a start-of-frame marker
  if (len >= 4 && b.getUint16(0) === 0xffd8) {
    let o = 2;
    while (o + 9 < len) {
      if (b.getUint8(o) !== 0xff) { o++; continue; }
      const marker = b.getUint8(o + 1);
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { o += 2; continue; }
      const segLen = b.getUint16(o + 2);
      const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isSof) return { h: b.getUint16(o + 5), w: b.getUint16(o + 7) };
      o += 2 + segLen;
    }
    return null;
  }
  // WebP: RIFF....WEBP then VP8 / VP8L / VP8X chunk
  if (len >= 30 && b.getUint32(0) === 0x52494646 && b.getUint32(8) === 0x57454250) {
    const chunk = b.getUint32(12);
    if (chunk === 0x56503820) return { w: b.getUint16(26, true) & 0x3fff, h: b.getUint16(28, true) & 0x3fff }; // 'VP8 '
    if (chunk === 0x5650384c) { // 'VP8L'
      const bits = b.getUint32(21, true);
      return { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (chunk === 0x56503858) { // 'VP8X'
      const w = (b.getUint8(24) | (b.getUint8(25) << 8) | (b.getUint8(26) << 16)) + 1;
      const h = (b.getUint8(27) | (b.getUint8(28) << 8) | (b.getUint8(29) << 16)) + 1;
      return { w, h };
    }
  }
  return null;
}

/**
 * Decode an uploaded file into an RGBA copy at most MAX_SIDE on the longer side.
 * The file itself is never modified. Large images are resized while decoding so the
 * full-size bitmap is not held in memory.
 */
export async function decodeFile(file: File): Promise<Decoded> {
  const size = await readImageSize(file);
  if (size && size.w * size.h > MAX_MEGAPIXELS * 1e6) {
    throw new Error(`larger than ${MAX_MEGAPIXELS} megapixels`);
  }
  let bmp: ImageBitmap;
  let origW: number, origH: number;
  if (size) {
    origW = size.w; origH = size.h;
    const scale = Math.min(1, MAX_SIDE / Math.max(origW, origH));
    bmp = scale < 1
      ? await createImageBitmap(file, { resizeWidth: Math.round(origW * scale), resizeHeight: Math.round(origH * scale), resizeQuality: 'high' })
      : await createImageBitmap(file);
  } else {
    bmp = await createImageBitmap(file);
    origW = bmp.width; origH = bmp.height;
    if (origW * origH > MAX_MEGAPIXELS * 1e6) { bmp.close(); throw new Error(`larger than ${MAX_MEGAPIXELS} megapixels`); }
  }
  // The header can disagree with the decoded orientation (EXIF rotation); use the bitmap's own aspect.
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.round(bmp.height * scale));
  if (bmp.height > bmp.width !== origH > origW) [origW, origH] = [origH, origW];
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const data = ctx.getImageData(0, 0, w, h).data;
  return { w, h, origW, origH, rgba: data };
}
export function rgbaToCanvas(rgba: Uint8ClampedArray, w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(rgba), w, h), 0, 0);
  return c;
}

/** White where mask is set, black elsewhere (the format Stability's mask input expects). */
export function maskToCanvas(mask: Uint8Array, w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  const id = ctx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const v = mask[i] ? 255 : 0;
    id.data[i * 4] = v; id.data[i * 4 + 1] = v; id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(id, 0, 0);
  return c;
}

export function scaleCanvas(src: HTMLCanvasElement, maxSide: number): HTMLCanvasElement {
  const s = Math.min(1, maxSide / Math.max(src.width, src.height));
  if (s === 1) return src;
  const c = document.createElement('canvas');
  c.width = Math.round(src.width * s); c.height = Math.round(src.height * s);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, c.width, c.height);
  return c;
}

export function canvasToBlob(c: HTMLCanvasElement, type = 'image/png', quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => c.toBlob(b => (b ? resolve(b) : reject(new Error('Could not encode image'))), type, quality));
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] ?? '');
    r.onerror = () => reject(new Error('Could not read image data'));
    r.readAsDataURL(blob);
  });
}

export function base64ToBlob(b64: string, mime: string): Blob {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export const baseName = (name: string) => name.replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '_') || 'image';
