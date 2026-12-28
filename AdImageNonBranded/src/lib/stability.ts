import { base64ToBlob } from './image.ts';

export interface AppConfig { stabilityEndpoint: string; requiresAccessCode: boolean }

/** Only HTTPS endpoints are accepted, so the access code and photos are never sent in clear text. */
function safeEndpoint(raw: unknown): string {
  if (typeof raw !== 'string' || !raw) return '';
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' ? u.toString() : '';
  } catch {
    return '';
  }
}

export async function loadConfig(): Promise<AppConfig> {
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}config.json`, { cache: 'no-store' });
    if (!r.ok) throw new Error(String(r.status));
    const j: unknown = await r.json();
    const o = (j && typeof j === 'object' ? j : {}) as Record<string, unknown>;
    return { stabilityEndpoint: safeEndpoint(o.stabilityEndpoint), requiresAccessCode: o.requiresAccessCode !== false };
  } catch {
    return { stabilityEndpoint: '', requiresAccessCode: true };
  }
}

/**
 * Sends the image plus the branding mask to our own AWS Lambda proxy, which calls Stability AI.
 * The Stability API key lives only in the Lambda. It is never in this browser app.
 */
export async function stabilityErase(cfg: AppConfig, accessCode: string, imageB64: string, maskB64: string): Promise<Blob> {
  if (!cfg.stabilityEndpoint) throw new Error('Stability AI is not connected');
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 120000);
  try {
    const r = await fetch(cfg.stabilityEndpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-access-code': accessCode },
      body: JSON.stringify({ image: imageB64, mask: maskB64 }),
      signal: ctl.signal,
    });
    const j = (await r.json().catch(() => ({}))) as { error?: unknown; image?: unknown; mime?: unknown };
    if (!r.ok) {
      if (r.status === 401) throw new Error('The access code is not correct.');
      if (r.status === 429) throw new Error('Too many requests right now. Wait a minute and try again.');
      throw new Error(typeof j.error === 'string' ? j.error : `Stability service returned ${r.status}`);
    }
    if (typeof j.image !== 'string' || !j.image) throw new Error('Stability service returned no image');
    const mime = j.mime === 'image/png' || j.mime === 'image/webp' || j.mime === 'image/jpeg' ? j.mime : 'image/webp';
    return base64ToBlob(j.image, mime);
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw new Error('Stability request timed out');
    throw e;
  } finally { clearTimeout(timer); }
}
