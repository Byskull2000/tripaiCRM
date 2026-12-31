import { createElement } from 'react';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface RankItem {
  label: string;
  value: number;
  display?: string;
  leading?: ReactNode;
  hint?: string;
  /** For items that are different kinds of thing: an icon and a bar in the same color. */
  icon?: LucideIcon;
  color?: string;
}

/** Compares amounts: one row per item, longest bar = largest value. One color unless the items carry their own. */
export function RankBars({ items, max, dense }: { items: RankItem[]; max?: number; /** One line per item, for long lists. */ dense?: boolean }) {
  const top = max ?? Math.max(1, ...items.map(i => i.value));
  return (
    <ul className={dense ? 'space-y-2.5' : 'space-y-3'}>
      {items.map((item, i) => {
        const icon = item.icon ? createElement(item.icon, { className: cn('shrink-0', dense ? 'size-4' : 'size-5'), color: item.color }) : item.leading;
        const name = <>{item.label}{item.hint && <span className="ml-1.5 text-xs text-ink-3">{item.hint}</span>}</>;
        const value = <span className={cn('font-medium tabular-nums', dense && 'w-9 shrink-0 text-right')}>{item.display ?? item.value}</span>;
        const bar = (
          <span className={cn('block h-1.5 rounded-full bg-sunken', dense && 'min-w-0 flex-1')}>
            <span className="block h-full origin-left animate-grow-x rounded-full bg-data transition-[width] duration-500 ease-soft"
              style={{ width: `${(item.value / top) * 100}%`, animationDelay: `${i * 40}ms`, background: item.color }} />
          </span>
        );
        return (
          <li key={item.label} className="flex items-center gap-3">
            {icon}
            {dense ? (
              <>
                <span className="w-26 shrink-0">{name}</span>
                {bar}
                {value}
              </>
            ) : (
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <span>{name}</span>
                  {value}
                </div>
                {bar}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
