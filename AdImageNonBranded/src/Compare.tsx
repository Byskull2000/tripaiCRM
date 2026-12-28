import { useState } from 'react';

/** Before/after slider: original on the left of the handle, edited image on the right. */
export function Compare({ before, after, alt }: { before: string; after: string; alt: string }) {
  const [pos, setPos] = useState(50);
  return (
    <div>
      <div style={{ position: 'relative', lineHeight: 0, borderRadius: 8, overflow: 'hidden', background: '#eee', userSelect: 'none' }}>
        <img src={after} alt={`${alt} (edited)`} style={{ width: '100%', display: 'block' }} draggable={false} />
        <img src={before} alt={`${alt} (original)`} draggable={false}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'fill', clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${pos}%`, width: 2, background: '#fff', boxShadow: '0 0 4px rgba(0,0,0,0.5)' }} />
        <span style={{ position: 'absolute', top: 8, left: 8, background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: 11, padding: '2px 8px', borderRadius: 10, lineHeight: 1.5 }}>Original</span>
        <span style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(192,57,43,0.9)', color: '#fff', fontSize: 11, padding: '2px 8px', borderRadius: 10, lineHeight: 1.5 }}>Edited</span>
      </div>
      <input type="range" min={0} max={100} value={pos} onChange={e => setPos(Number(e.target.value))} aria-label="Compare original and edited"
        style={{ width: '100%', marginTop: 8, accentColor: '#C0392B', minHeight: 32 }} />
    </div>
  );
}
