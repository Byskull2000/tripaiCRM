import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { toneFill } from '../../lib/tone';
import type { Tone } from '../../lib/tone';

export interface TickPart { label: string; value: number; tone: Tone; detail?: ReactNode }

/** Splits a whole into `ticks` marks; every part with a value keeps at least one. */
function share(parts: TickPart[], ticks: number): number[] {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const counts = parts.map(p => (p.value ? Math.max(1, Math.floor((p.value / total) * ticks)) : 0));
  let rest = ticks - counts.reduce((s, n) => s + n, 0);
  for (const i of parts.map((_, i) => i).sort((a, b) => parts[b].value - parts[a].value)) {
    if (rest <= 0) break;
    counts[i]++;
    rest--;
  }
  return counts;
}

/** Parts of a whole as thin marks, with a legend that carries the exact numbers. */
export function TickBar({ parts, ticks = 48 }: { parts: TickPart[]; ticks?: number }) {
  const marks = share(parts, ticks).flatMap((n, i) => Array.from({ length: n }, () => parts[i]));
  return (
    <div className="@container">
      <div aria-hidden className="flex h-10 gap-[3px]">
        {marks.map((p, i) => (
          <span key={i} title={`${p.label}: ${p.value}`} className={cn('min-w-0 flex-1 origin-bottom animate-grow-y rounded-[2px]', toneFill[p.tone])} style={{ animationDelay: `${i * 9}ms` }} />
        ))}
      </div>
      <ul className={cn('mt-4 gap-x-3 gap-y-2', parts.length === 4 ? 'grid grid-cols-2 @md:grid-cols-4' : 'flex flex-wrap justify-between')}>
        {parts.map(p => (
          <li key={p.label} className="min-w-0">
            <span className="flex items-center gap-1.5 text-xs whitespace-nowrap text-ink-3">
              <span className={cn('size-1.5 rounded-full', toneFill[p.tone])} />{p.label} · {p.value}
            </span>
            {p.detail && <span className="mt-0.5 block font-medium">{p.detail}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
