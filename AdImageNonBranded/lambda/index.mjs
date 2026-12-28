// AWS Lambda (Node 20+) proxy for Stability AI "Erase".
// Keeps the Stability API key out of the browser. Deployed by ../setup-stability.ps1 with a Function URL.
//
// Environment variables:
//   STABILITY_API_KEY  your Stability AI key (prefer AWS Secrets Manager for production)
//   ACCESS_CODE        long random code the app sends in the x-access-code header
//
// Request  (JSON): { image: <base64 jpeg/png>, mask: <base64 png, white = remove> }
// Response (JSON): { image: <base64 webp>, mime: "image/webp" }
//
// Abuse limits: reserved concurrency is set by the setup script, and request size is capped here.
// For stronger protection put API Gateway or CloudFront + WAF (rate limiting) in front of it.

import { timingSafeEqual } from 'node:crypto';

const ENDPOINT = 'https://api.stability.ai/v2beta/stable-image/edit/erase';
const MAX_B64_CHARS = 5_500_000; // about 4 MB of image data per field; Function URL requests are capped at 6 MB
const UPSTREAM_TIMEOUT_MS = 55_000;

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  body: JSON.stringify(body),
});

/** Constant-time string comparison, so response timing does not reveal how much of the code was right. */
function sameSecret(given, expected) {
  if (typeof given !== 'string' || typeof expected !== 'string' || !expected) return false;
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

const isBase64 = s => typeof s === 'string' && s.length > 0 && s.length <= MAX_B64_CHARS && /^[A-Za-z0-9+/]+={0,2}$/.test(s);

/** Detect PNG / JPEG / WebP from the first bytes; returns null for anything else. */
function sniffImage(buf) {
  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png';
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

export const handler = async (event) => {
  const headers = Object.fromEntries(Object.entries(event.headers ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
  if (!sameSecret(headers['x-access-code'], process.env.ACCESS_CODE)) return json(401, { error: 'Invalid access code' });
  if (!process.env.STABILITY_API_KEY) return json(500, { error: 'Stability API key is not configured' });

  let body;
  try { body = JSON.parse(event.isBase64Encoded ? Buffer.from(event.body ?? '', 'base64').toString() : event.body ?? ''); }
  catch { return json(400, { error: 'Body must be JSON' }); }
  if (!isBase64(body?.image) || !isBase64(body?.mask)) return json(400, { error: 'image and mask must be base64 strings under about 4 MB' });

  const image = Buffer.from(body.image, 'base64');
  const mask = Buffer.from(body.mask, 'base64');
  const imageType = sniffImage(image), maskType = sniffImage(mask);
  if (!imageType || !maskType) return json(400, { error: 'image and mask must be PNG, JPEG or WebP' });

  const form = new FormData();
  form.append('image', new Blob([image], { type: imageType }), `image.${imageType.split('/')[1]}`);
  form.append('mask', new Blob([mask], { type: maskType }), `mask.${maskType.split('/')[1]}`);
  form.append('grow_mask', '6');
  form.append('output_format', 'webp'); // keeps responses under the 6 MB Lambda limit

  let res;
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.STABILITY_API_KEY}`, accept: 'image/*' },
      body: form,
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch (e) {
    console.error('Stability request failed', e?.name, e?.message);
    return json(504, { error: e?.name === 'TimeoutError' ? 'Stability AI took too long' : 'Could not reach Stability AI' });
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    console.error('Stability error', res.status, text.slice(0, 500)); // logged server-side only
    if (res.status === 429) return json(429, { error: 'Stability AI rate limit reached, try again shortly' });
    if (res.status === 402) return json(502, { error: 'Stability AI account is out of credits' });
    return json(502, { error: `Stability AI error ${res.status}` });
  }
  const out = Buffer.from(await res.arrayBuffer());
  return json(200, { image: out.toString('base64'), mime: 'image/webp' });
};
