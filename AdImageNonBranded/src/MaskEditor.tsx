import { useEffect, useRef, useState } from 'react';
import { X, Eraser, Paintbrush, Trash2 } from 'lucide-react';

interface Props {
  title: string;
  imageUrl: string;
  w: number;
  h: number;
  autoMask: Uint8Array | null;
  initialBrush: Uint8Array | null;
  initialSnap: boolean;
  onSave: (brush: Uint8Array | null, snap: boolean) => void;
  onClose: () => void;
}

/** Lets the user paint over any branding the auto-detector missed (e.g. text on the turntable). */
export function MaskEditor({ title, imageUrl, w, h, autoMask, initialBrush, initialSnap, onSave, onClose }: Props) {
  const autoRef = useRef<HTMLCanvasElement>(null);
  const brushRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<'paint' | 'erase'>('paint');
  const [size, setSize] = useState(Math.round(Math.max(w, h) * 0.03));
  const [snap, setSnap] = useState(initialSnap);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    const a = autoRef.current!, b = brushRef.current!;
    a.width = w; a.height = h; b.width = w; b.height = h;
    if (autoMask) {
      const ctx = a.getContext('2d')!;
      const id = ctx.createImageData(w, h);
      for (let i = 0; i < w * h; i++) if (autoMask[i]) { id.data[i * 4] = 29; id.data[i * 4 + 1] = 111; id.data[i * 4 + 2] = 164; id.data[i * 4 + 3] = 140; }
      ctx.putImageData(id, 0, 0);
    }
    if (initialBrush) {
      const ctx = b.getContext('2d')!;
      const id = ctx.createImageData(w, h);
      for (let i = 0; i < w * h; i++) if (initialBrush[i]) { id.data[i * 4] = 192; id.data[i * 4 + 1] = 57; id.data[i * 4 + 2] = 43; id.data[i * 4 + 3] = 150; }
      ctx.putImageData(id, 0, 0);
    }
  }, [w, h, autoMask, initialBrush]);

  const pos = (e: React.PointerEvent) => {
    const r = brushRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * w) / r.width, y: ((e.clientY - r.top) * h) / r.height };
  };
  const stroke = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const ctx = brushRef.current!.getContext('2d')!;
    ctx.globalCompositeOperation = mode === 'paint' ? 'source-over' : 'destination-out';
    ctx.strokeStyle = 'rgba(192,57,43,0.6)';
    ctx.lineWidth = size; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
  };
  const down = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const p = pos(e); last.current = p; stroke(p, p);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current || !last.current) return;
    const p = pos(e); stroke(last.current, p); last.current = p;
  };
  const up = () => { drawing.current = false; last.current = null; };

  const clear = () => brushRef.current!.getContext('2d')!.clearRect(0, 0, w, h);

  const save = () => {
    const data = brushRef.current!.getContext('2d')!.getImageData(0, 0, w, h).data;
    const out = new Uint8Array(w * h);
    let any = false;
    for (let i = 0; i < w * h; i++) if (data[i * 4 + 3] > 20) { out[i] = 255; any = true; }
    onSave(any ? out : null, snap);
  };

  const btn = (active: boolean): React.CSSProperties => ({
    display: 'flex', alignItems: 'center', gap: 6, minHeight: 44, padding: '0 14px', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600,
    border: `1px solid ${active ? '#F5C6BE' : '#D6D3CD'}`, background: active ? '#FDF1EF' : '#fff', color: active ? '#C0392B' : '#555',
  });

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 10 }}>
      <div role="dialog" aria-modal="true" aria-labelledby="mask-editor-title" onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: 12, width: '100%', maxWidth: 900, maxHeight: '96vh', overflow: 'auto', padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <div id="mask-editor-title" style={{ fontWeight: 700, fontSize: 16 }}>Mark branding to remove: {title}</div>
          <button onClick={onClose} aria-label="Close editor" style={{ background: 'none', border: 'none', minWidth: 44, minHeight: 44, cursor: 'pointer', color: '#888' }}><X size={20} /></button>
        </div>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 10 }}>
          Paint over any logo or text still showing, such as the words on the turntable. The{' '}
          <span style={{ color: '#1D6FA4', fontWeight: 600 }}>blue</span> area was found automatically.
          With snapping on, only the text strokes under your brush are removed, so a loose stroke will not touch the car.
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
          <button onClick={() => setMode('paint')} style={btn(mode === 'paint')}><Paintbrush size={15} /> Paint</button>
          <button onClick={() => setMode('erase')} style={btn(mode === 'erase')}><Eraser size={15} /> Erase</button>
          <button onClick={clear} style={btn(false)}><Trash2 size={15} /> Clear</button>
          <label style={{ fontSize: 12, color: '#555', display: 'flex', alignItems: 'center', gap: 6 }}>
            Brush
            <input type="range" min={6} max={Math.max(60, Math.round(Math.max(w, h) * 0.08))} value={size} onChange={e => setSize(Number(e.target.value))} />
          </label>
          <label style={{ fontSize: 12, color: '#555', display: 'flex', alignItems: 'center', gap: 6, minHeight: 44 }}>
            <input type="checkbox" checked={snap} onChange={e => setSnap(e.target.checked)} style={{ width: 18, height: 18, accentColor: '#C0392B' }} />
            Snap to text strokes
          </label>
        </div>
        <div style={{ position: 'relative', width: '100%', lineHeight: 0, background: '#eee', borderRadius: 8, overflow: 'hidden' }}>
          <img src={imageUrl} alt={title} style={{ width: '100%', height: 'auto', display: 'block' }} draggable={false} />
          <canvas ref={autoRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
          <canvas ref={brushRef} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
            aria-label="Paint over branding to remove" role="img"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', touchAction: 'none', cursor: 'crosshair' }} />
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 12 }}>
          <button onClick={onClose} style={btn(false)}>Cancel</button>
          <button onClick={save} style={{ ...btn(true), background: '#C0392B', color: '#fff', border: '1px solid #C0392B' }}>Save marks</button>
        </div>
      </div>
    </div>
  );
}
