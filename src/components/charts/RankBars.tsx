import type { ReactNode } from 'react';

export interface RankItem { label: string; value: number; display?: string; leading?: ReactNode; hint?: string }

/** Compares amounts: one row per item, longest bar = largest value. One color, because length already says it. */
export function RankBars({ items, max }: { items: RankItem[]; max?: number }) {
  const top = max ?? Math.max(1, ...items.map(i => i.value));
  return (
    <ul className="space-y-3">
      {items.map((item, i) => (
        <li key={item.label} className="flex items-center gap-3">
          {item.leading}
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span>{item.label}{item.hint && <span className="ml-1.5 text-xs text-ink-3">{item.hint}</span>}</span>
              <span className="font-medium tabular-nums">{item.display ?? item.value}</span>
            </div>
            <span className="block h-1.5 rounded-full bg-sunken">
              <span className="block h-full origin-left animate-grow-x rounded-full bg-accent transition-[width] duration-500 ease-soft"
                style={{ width: `${(item.value / top) * 100}%`, animationDelay: `${i * 40}ms` }} />
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
