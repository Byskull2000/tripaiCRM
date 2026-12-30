import type { ReactNode } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/cn';
import { toneFill } from '../../lib/tone';
import type { Tone } from '../../lib/tone';
import { AnimatedNumber } from './AnimatedNumber';
import { Badge } from './Badge';

export interface Stat {
  label: string;
  value: number | string;
  /** Must be a stable function (declared outside the component). */
  format?: (n: number) => string;
  hint?: ReactNode;
  icon?: LucideIcon;
  /** Adds a status dot next to the label. */
  tone?: Tone;
  /** Change against last month, in percent. */
  delta?: number;
  onClick?: () => void;
  selected?: boolean;
}

export function Delta({ value }: { value: number }) {
  const up = value >= 0;
  return <Badge tone={up ? 'good' : 'bad'} icon={up ? TrendingUp : TrendingDown}>{up ? '+' : '−'}{Math.abs(value).toFixed(1)}%</Badge>;
}

const columns: Record<number, string> = {
  3: 'grid-cols-3',
  4: 'grid-cols-2 @xl:grid-cols-4',
  5: 'grid-cols-2 @xl:grid-cols-5',
  6: 'grid-cols-3 @4xl:grid-cols-6',
  8: 'grid-cols-2 @xl:grid-cols-4',
};

/** Key figures in one divided panel. Use it at the top of a screen instead of separate cards. */
export function StatStrip({ stats }: { stats: Stat[] }) {
  return (
    <div className="@container">
      <div className={cn('grid gap-px overflow-hidden rounded-card border border-line bg-line shadow-card', columns[stats.length] ?? columns[4])}>
        {stats.map(s => {
          const Icon = s.icon;
          const body = (
            <>
              <span className="flex items-center gap-1.5 text-xs text-ink-3">
                {s.tone && <span className={cn('size-1.5 shrink-0 rounded-full', s.tone === 'neutral' ? 'bg-ink-3' : toneFill[s.tone])} />}
                {Icon && <Icon className="size-3.5 shrink-0 @max-xs:hidden" />}
                <span>{s.label}</span>
              </span>
              <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-2xl font-semibold tracking-[-0.03em]">
                  {typeof s.value === 'number' ? <AnimatedNumber value={s.value} format={s.format} /> : s.value}
                </span>
                {s.delta !== undefined && <Delta value={s.delta} />}
              </span>
              {s.hint && <span className="mt-0.5 block text-xs text-ink-3">{s.hint}</span>}
            </>
          );
          const cell = 'min-w-0 px-5 py-4 text-left @max-3xl:px-4 @max-md:px-3.5 @max-xl:last:odd:col-span-2';
          return s.onClick
            ? <button key={s.label} type="button" onClick={s.onClick} aria-pressed={s.selected} className={cn(cell, 'transition-colors focus-visible:-outline-offset-2', s.selected ? 'bg-accent-soft' : 'bg-white hover:bg-panel')}>{body}</button>
            : <div key={s.label} className={cn(cell, 'bg-white')}>{body}</div>;
        })}
      </div>
    </div>
  );
}
