import { useEffect, useRef, useState } from 'react';
import { Upload, Wand2, Sparkles, Download, Paintbrush, Trash2, ShieldCheck, Loader2, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { loadCv } from './lib/opencv.ts';
import { autoWallLogoMask, autoTurntableTextMask, refineBrush, unionMasks, inpaintRgba, maskCoverage } from './lib/pipeline.ts';
import { decodeFile, rgbaToCanvas, maskToCanvas, scaleCanvas, canvasToBlob, blobToBase64, baseName, MAX_SIDE } from './lib/image.ts';
import { loadConfig, stabilityErase } from './lib/stability.ts';
import type { AppConfig } from './lib/stability.ts';
import { MaskEditor } from './MaskEditor.tsx';
import { Compare } from './Compare.tsx';

const MAX_IMAGES = 4;
const MAX_FILE_MB = 15;
const STABILITY_MAX_SIDE = 1536;

type Status = 'idle' | 'working' | 'done' | 'error';
type View = 'original' | 'opencv' | 'stability' | 'compare';

interface Item {
  id: string;
  name: string;
  w: number;
  h: number;
  /** Size of the uploaded photo before it was scaled down to MAX_SIDE. */
  origW: number;
  origH: number;
  rgba: Uint8ClampedArray<ArrayBuffer>;
  originalUrl: string; // object URL of the untouched uploaded file. The original is never altered.
  autoMask: Uint8Array | null;
  brush: Uint8Array | null;
  snap: boolean;
  finalMask: Uint8Array | null;
  cvUrl: string | null;
  cvStatus: Status;
  cvNote: string | null;
  stUrl: string | null;
  stSize: string | null;
  stStatus: Status;
  stError: string | null;
  view: View;
}

const C = { red: '#C0392B', border: '#E8E6E2', text: '#1A1A1A', muted: '#888', bg: '#F5F4F2' };

let idCounter = 0;
// crypto.randomUUID() is unavailable on plain-HTTP pages (the S3 website endpoint), so use a simple counter.
const nextId = () => `img-${Date.now()}-${++idCounter}`;

const tick = () => new Promise<void>(r => setTimeout(r, 0)); // let the browser paint between heavy steps

function download(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
}

function imageSize(blob: Blob): Promise<string> {
  return createImageBitmap(blob).then(b => { const s = `${b.width}×${b.height}`; b.close(); return s; }).catch(() => '');
}

export default function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [cfg, setCfg] = useState<AppConfig | null>(null);
  // Access code lives in memory only (not in browser storage), so other scripts on the site cannot read it later.
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [cvLoading, setCvLoading] = useState(false);

  // itemsRef is the source of truth for async steps; it is updated together with state in commit().
  const itemsRef = useRef<Item[]>([]);
  // Per-item run tokens: results from an older or cancelled run are discarded.
  const cvRun = useRef(new Map<string, number>());
  const stRun = useRef(new Map<string, number>());
  const pendingAdds = useRef(0);

  const commit = (next: Item[]) => { itemsRef.current = next; setItems(next); };
  const find = (id: string) => itemsRef.current.find(i => i.id === id);
  const patch = (id: string, p: Partial<Item>) => commit(itemsRef.current.map(it => (it.id === id ? { ...it, ...p } : it)));
  const bump = (runs: Map<string, number>, id: string) => { const t = (runs.get(id) ?? 0) + 1; runs.set(id, t); return t; };

  useEffect(() => { loadConfig().then(setCfg); }, []);

  // A photo dropped outside the drop zone would make the browser open it and lose all work.
  useEffect(() => {
    const stop = (e: DragEvent) => e.preventDefault();
    window.addEventListener('dragover', stop);
    window.addEventListener('drop', stop);
    return () => { window.removeEventListener('dragover', stop); window.removeEventListener('drop', stop); };
  }, []);

  // Free all object URLs when the app unmounts.
  useEffect(() => () => {
    for (const it of itemsRef.current) [it.originalUrl, it.cvUrl, it.stUrl].forEach(u => u && URL.revokeObjectURL(u));
  }, []);

  const stabilityReady = !!cfg?.stabilityEndpoint;

  // ---------- upload ----------
  const addFiles = async (files: FileList | File[]) => {
    setMsg(null);
    const problems: string[] = [];
    let skipped = 0;
    for (const f of Array.from(files)) {
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { problems.push(`${f.name}: use JPG, PNG or WebP`); continue; }
      if (f.size > MAX_FILE_MB * 1024 * 1024) { problems.push(`${f.name}: larger than ${MAX_FILE_MB} MB`); continue; }
      // Reserve a slot before the slow decode so two quick drops cannot exceed the limit.
      if (itemsRef.current.length + pendingAdds.current >= MAX_IMAGES) { skipped++; continue; }
      pendingAdds.current++;
      try {
        const d = await decodeFile(f);
        commit([...itemsRef.current, {
          id: nextId(), name: f.name, w: d.w, h: d.h, origW: d.origW, origH: d.origH, rgba: d.rgba,
          originalUrl: URL.createObjectURL(f), autoMask: null, brush: null, snap: true, finalMask: null,
          cvUrl: null, cvStatus: 'idle', cvNote: null,
          stUrl: null, stSize: null, stStatus: 'idle', stError: null, view: 'original',
        }]);
      } catch (e) {
        problems.push(`${f.name}: ${e instanceof Error && e.message.startsWith('larger') ? e.message : 'could not be read as an image'}`);
      } finally {
        pendingAdds.current--;
      }
    }
    if (skipped) problems.push(`${skipped} photo(s) not added: the limit is ${MAX_IMAGES} at a time. Remove one first.`);
    if (problems.length) setMsg(problems.join(' · '));
  };

  const removeItem = (id: string) => {
    const it = find(id);
    if (!it) return;
    bump(cvRun.current, id); bump(stRun.current, id); // any in-flight result for this photo is now discarded
    [it.originalUrl, it.cvUrl, it.stUrl].forEach(u => u && URL.revokeObjectURL(u));
    if (editId === id) setEditId(null);
    commit(itemsRef.current.filter(i => i.id !== id));
  };

  // ---------- step 1: OpenCV ----------
  const runOpenCv = async (id: string, over?: Partial<Pick<Item, 'brush' | 'snap'>>) => {
    const it0 = find(id);
    if (!it0 || it0.cvStatus === 'working' || it0.stStatus === 'working') return;
    const it = { ...it0, ...over };
    const token = bump(cvRun.current, id);
    bump(stRun.current, id); // a new mask makes any Stability result stale
    patch(id, { cvStatus: 'working', cvNote: null, ...over });
    const current = () => cvRun.current.get(id) === token && !!find(id);
    try {
      setCvLoading(true);
      const { cv } = await loadCv();
      setCvLoading(false);
      await tick();
      if (!current()) return;
      const wall = autoWallLogoMask(cv, it.rgba, it.w, it.h);
      await tick();
      if (!current()) return;
      const ring = autoTurntableTextMask(cv, it.rgba, it.w, it.h);
      const auto = unionMasks(wall, ring.mask);
      const brushMask = it.brush ? refineBrush(cv, it.rgba, it.w, it.h, it.brush, it.snap) : null;
      const mask = brushMask ? unionMasks(auto, brushMask) : auto;
      await tick();
      if (!current()) return;
      const found = [maskCoverage(wall) ? 'wall logo' : '', ring.letters ? 'turntable text' : '', brushMask ? 'your marks' : ''].filter(Boolean);
      let note: string | null = found.length ? `Removed: ${found.join(', ')}. The turntable ring itself is kept.` : null;
      let blob: Blob;
      if (maskCoverage(mask) === 0) {
        note = 'No branding was found automatically. Use "Mark branding" to paint over anything you want removed.';
        blob = await canvasToBlob(rgbaToCanvas(it.rgba, it.w, it.h));
      } else {
        const out = inpaintRgba(cv, it.rgba, it.w, it.h, mask, 6);
        blob = await canvasToBlob(rgbaToCanvas(out, it.w, it.h));
      }
      if (!current()) return; // removed or re-run meanwhile: do not create a URL that nobody frees
      const old = find(id)!;
      [old.cvUrl, old.stUrl].forEach(u => u && URL.revokeObjectURL(u));
      patch(id, {
        autoMask: auto, finalMask: maskCoverage(mask) ? mask : null,
        cvUrl: URL.createObjectURL(blob), cvStatus: 'done', cvNote: note, view: 'compare',
        stUrl: null, stSize: null, stStatus: 'idle', stError: null,
      });
    } catch (e) {
      setCvLoading(false);
      if (current()) patch(id, { cvStatus: 'error', cvNote: e instanceof Error ? e.message : 'Processing failed' });
    }
  };

  const runAllOpenCv = async () => {
    for (const it of [...itemsRef.current]) await runOpenCv(it.id);
  };

  // ---------- step 2: Stability AI ----------
  const runStability = async (id: string) => {
    const it = find(id);
    if (!it || !cfg || !it.finalMask || it.cvStatus !== 'done' || it.stStatus === 'working') return;
    const token = bump(stRun.current, id);
    const current = () => stRun.current.get(id) === token && !!find(id);
    patch(id, { stStatus: 'working', stError: null });
    try {
      const imgCanvas = scaleCanvas(rgbaToCanvas(it.rgba, it.w, it.h), STABILITY_MAX_SIDE);
      const maskCanvas = scaleCanvas(maskToCanvas(it.finalMask, it.w, it.h), STABILITY_MAX_SIDE);
      const [imgB64, maskB64] = await Promise.all([
        canvasToBlob(imgCanvas, 'image/jpeg', 0.92).then(blobToBase64),
        canvasToBlob(maskCanvas).then(blobToBase64),
      ]);
      const blob = await stabilityErase(cfg, code.trim(), imgB64, maskB64);
      const size = await imageSize(blob);
      if (!current()) return;
      const prev = find(id)?.stUrl;
      if (prev) URL.revokeObjectURL(prev);
      patch(id, { stUrl: URL.createObjectURL(blob), stSize: size, stStatus: 'done', view: 'stability' });
    } catch (e) {
      if (current()) patch(id, { stStatus: 'error', stError: e instanceof Error ? e.message : 'Stability AI step failed' });
    }
  };

  const runAllStability = async () => {
    for (const it of [...itemsRef.current]) await runStability(it.id);
  };

  // ---------- derived ----------
  const anyCv = items.some(i => i.cvStatus === 'done');
  const busy = items.some(i => i.cvStatus === 'working' || i.stStatus === 'working');
  const editing = items.find(i => i.id === editId) ?? null;

  const card = (it: Item) => {
    const working = it.cvStatus === 'working' || it.stStatus === 'working';
    const best = it.stUrl ?? it.cvUrl;
    const shown =
      it.view === 'opencv' && it.cvUrl ? it.cvUrl :
      it.view === 'stability' && it.stUrl ? it.stUrl : it.originalUrl;
    const resized = it.origW !== it.w || it.origH !== it.h;
    const canStability = it.cvStatus === 'done' && !!it.finalMask && stabilityReady && !working;
    const tab = (v: View, label: string, enabled: boolean) => (
      <button key={v} disabled={!enabled} onClick={() => patch(it.id, { view: v })} aria-pressed={it.view === v}
        style={{
          flex: 1, minHeight: 40, border: 'none', cursor: enabled ? 'pointer' : 'not-allowed', fontSize: 12, fontWeight: 600,
          background: it.view === v ? '#fff' : 'transparent', color: it.view === v ? C.red : enabled ? '#555' : '#BBB',
          borderRadius: 6, boxShadow: it.view === v ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
        }}>{label}</button>
    );
    const small: React.CSSProperties = {
      minHeight: 44, padding: '0 12px', borderRadius: 8, border: `1px solid #D6D3CD`, background: '#fff', color: '#555',
      fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
    };
    const disabledLook = (on: boolean): React.CSSProperties => (on ? {} : { opacity: 0.5, cursor: 'not-allowed' });
    return (
      <section key={it.id} aria-label={it.name} style={{ background: '#fff', border: `1px solid ${C.border}`, borderRadius: 10, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{it.name}</div>
            <div style={{ fontSize: 11, color: C.muted }}>
              {resized
                ? <>Original {it.origW}×{it.origH}px (file unchanged) · results are {it.w}×{it.h}px</>
                : <>{it.w}×{it.h}px · original file kept unchanged</>}
            </div>
          </div>
          <button onClick={() => removeItem(it.id)} aria-label={`Remove ${it.name}`} style={{ ...small, color: C.red, border: '1px solid #F5C6BE', background: '#FDF1EF', padding: 0, minWidth: 44, justifyContent: 'center' }}><Trash2 size={15} /></button>
        </div>

        <div style={{ display: 'flex', gap: 2, background: '#F0EFED', borderRadius: 8, padding: 3 }}>
          {tab('original', 'Original', true)}
          {tab('opencv', 'OpenCV', !!it.cvUrl)}
          {tab('stability', 'Stability AI', !!it.stUrl)}
          {tab('compare', 'Compare', !!best)}
        </div>

        <div style={{ position: 'relative' }}>
          {it.view === 'compare' && best
            ? <Compare before={it.originalUrl} after={best} alt={it.name} />
            : <img src={shown} alt={it.name} style={{ width: '100%', display: 'block', borderRadius: 8, background: '#eee' }} />}
          {working && (
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 8, fontSize: 13, fontWeight: 600, color: C.red }}>
              <Loader2 size={18} className="spin" /> {it.stStatus === 'working' ? 'Stability AI is working…' : cvLoading ? 'Loading image engine (first time only)…' : 'Removing branding…'}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }} aria-live="polite">
          {it.cvStatus === 'done' && <div style={{ color: '#2D8653', display: 'flex', gap: 6 }}><CheckCircle2 size={14} /> OpenCV result ready ({it.w}×{it.h}px)</div>}
          {it.cvNote && (it.cvNote.startsWith('Removed:')
            ? <div style={{ color: '#555', display: 'flex', gap: 6 }}><Info size={14} style={{ flexShrink: 0, marginTop: 2 }} /> {it.cvNote}</div>
            : <div style={{ color: it.cvStatus === 'error' ? C.red : '#B45309', display: 'flex', gap: 6 }}><AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 2 }} /> {it.cvNote}</div>)}
          {it.stStatus === 'done' && <div style={{ color: '#2D8653', display: 'flex', gap: 6 }}><CheckCircle2 size={14} /> Stability AI final ready{it.stSize ? ` (${it.stSize}px)` : ''}</div>}
          {it.stError && <div role="alert" style={{ color: C.red, display: 'flex', gap: 6 }}><AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 2 }} /> {it.stError}</div>}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button style={{ ...small, background: C.red, color: '#fff', border: `1px solid ${C.red}`, ...disabledLook(!working) }} disabled={working} onClick={() => runOpenCv(it.id)}>
            <Wand2 size={14} /> {it.cvStatus === 'done' ? 'Run again' : 'Remove branding'}
          </button>
          <button style={{ ...small, ...disabledLook(!working) }} disabled={working} onClick={() => setEditId(it.id)}><Paintbrush size={14} /> Mark branding</button>
          <button style={{ ...small, ...disabledLook(canStability) }} disabled={!canStability}
            title={stabilityReady ? '' : 'Stability AI is not connected yet'} onClick={() => runStability(it.id)}>
            <Sparkles size={14} /> Final (Stability AI)
          </button>
          {it.cvUrl && <button style={small} onClick={() => download(it.cvUrl!, `${baseName(it.name)}-nonbranded-opencv.png`)}><Download size={14} /> OpenCV</button>}
          {it.stUrl && <button style={small} onClick={() => download(it.stUrl!, `${baseName(it.name)}-nonbranded-final.webp`)}><Download size={14} /> Final</button>}
        </div>
      </section>
    );
  };

  return (
    <div style={{ minHeight: '100%', background: C.bg }}>
      <header style={{ background: '#fff', borderBottom: `1px solid ${C.border}`, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ fontWeight: 800, fontSize: 18, color: C.red }}>TripAI</div>
        <div style={{ fontWeight: 700, fontSize: 15 }}>Ad Image Studio</div>
        <span style={{ fontSize: 11, background: '#EBF4FB', color: '#1D6FA4', border: '1px solid #BDD7F0', padding: '2px 10px', borderRadius: 20, fontWeight: 600 }}>Non-branded</span>
        <span style={{ fontSize: 11, color: C.muted, marginLeft: 'auto' }}>MVP</span>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: 13, color: '#555', lineHeight: 1.6 }}>
          Upload 3–4 vehicle photos. <b>Step 1</b> removes the MEI logo and text with OpenCV in your browser (nothing is uploaded).
          <b> Step 2</b> sends the image and the marked areas to Stability AI for a cleaner final. Your original files are never changed.
          Results are at most {MAX_SIDE}px on the longer side.
        </div>

        <div
          onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
          style={{ border: `2px dashed ${drag ? C.red : '#D6D3CD'}`, background: drag ? '#FDF1EF' : '#fff', borderRadius: 12, padding: '22px 14px', textAlign: 'center' }}>
          <Upload size={26} color={C.red} />
          <div style={{ fontSize: 14, fontWeight: 600, margin: '6px 0 2px' }}>Drop photos here</div>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 10 }}>JPG, PNG or WebP · up to {MAX_IMAGES} images · {MAX_FILE_MB} MB each</div>
          <label style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '0 20px', background: C.red, color: '#fff', borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
            Choose photos
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple style={{ display: 'none' }}
              onChange={e => { if (e.target.files) addFiles(e.target.files); e.target.value = ''; }} />
          </label>
        </div>

        {msg && <div role="alert" style={{ background: '#FEF3C7', border: '1px solid #FCD34D', color: '#92400E', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>{msg}</div>}

        {items.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button onClick={runAllOpenCv} disabled={busy} style={{ minHeight: 46, padding: '0 18px', background: C.red, color: '#fff', border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 14, cursor: busy ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 8, opacity: busy ? 0.6 : 1 }}>
              <Wand2 size={16} /> Step 1: Remove branding (all)
            </button>
            <button onClick={runAllStability} disabled={busy || !anyCv || !stabilityReady}
              title={stabilityReady ? '' : 'Stability AI is not connected yet'}
              style={{ minHeight: 46, padding: '0 18px', background: '#fff', color: C.red, border: `1px solid ${C.red}`, borderRadius: 8, fontWeight: 700, fontSize: 14, cursor: busy || !anyCv || !stabilityReady ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 8, opacity: busy || !anyCv || !stabilityReady ? 0.5 : 1 }}>
              <Sparkles size={16} /> Step 2: Final with Stability AI (all)
            </button>
          </div>
        )}

        {cfg && !stabilityReady && (
          <div style={{ display: 'flex', gap: 8, background: '#EBF4FB', border: '1px solid #BDD7F0', color: '#1D4E73', borderRadius: 8, padding: '10px 12px', fontSize: 12, lineHeight: 1.5 }}>
            <Info size={16} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>Stability AI is not connected yet, so Step 2 is switched off. Step 1 (OpenCV) works now. Step 2 turns on once the secure Stability service is set up.</span>
          </div>
        )}

        {stabilityReady && cfg?.requiresAccessCode && (
          <label style={{ fontSize: 12, color: '#555', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <ShieldCheck size={15} color="#2D8653" /> Access code for Stability AI step
            <input type="password" value={code} onChange={e => setCode(e.target.value)} autoComplete="off" maxLength={128}
              style={{ minHeight: 44, border: '1px solid #D6D3CD', borderRadius: 8, padding: '0 12px', fontSize: 14, width: 260, maxWidth: '100%' }} />
          </label>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))', gap: 14 }}>
          {items.map(card)}
        </div>

        {items.length === 0 && (
          <div style={{ fontSize: 12, color: C.muted, textAlign: 'center', padding: 10 }}>
            Tip: the wall logo and the turntable lettering are found automatically. If anything remains, press “Mark branding” and paint over it.
          </div>
        )}
      </main>

      {editing && (
        <MaskEditor
          title={editing.name} imageUrl={editing.originalUrl} w={editing.w} h={editing.h}
          autoMask={editing.autoMask} initialBrush={editing.brush} initialSnap={editing.snap}
          onClose={() => setEditId(null)}
          onSave={(brush, snap) => { const id = editing.id; setEditId(null); runOpenCv(id, { brush, snap }); }}
        />
      )}
    </div>
  );
}
