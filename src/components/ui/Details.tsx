import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Info } from 'lucide-react';
import { cn } from '../../lib/cn';
import { toneSoft } from '../../lib/tone';
import type { Tone } from '../../lib/tone';

/** Label/value rows for detail panels. */
export function DetailList({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="divide-y divide-line">
      {items.map(({ label, value }) => (
        <div key={label} className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
          <dt className="shrink-0 text-ink-3">{label}</dt>
          <dd className="min-w-0 text-right font-medium break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Two to four small figures side by side. */
export function FigureRow({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid auto-cols-fr grid-flow-col divide-x divide-line rounded-xl border border-line">
      {items.map(f => (
        <div key={f.label} className="min-w-0 px-3 py-2.5 max-md:px-2.5">
          <dt className="text-2xs text-ink-3">{f.label}</dt>
          <dd className="mt-0.5 font-medium break-words">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <h3 className={cn('mb-2.5 text-xs font-medium text-ink-3', className)}>{children}</h3>;
}

/** Highlighted message inside a screen. */
export function Notice({ tone = 'neutral', icon: Icon = Info, title, children, action }: { tone?: Tone; icon?: LucideIcon; title?: ReactNode; children: ReactNode; action?: ReactNode }) {
  return (
    <div className={cn('flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-xs', tone === 'neutral' ? 'bg-panel text-ink-2' : toneSoft[tone])}>
      <Icon className="mt-0.5 size-3.5 shrink-0" />
      <div className="min-w-0 flex-1">
        {title && <div className="font-medium">{title}</div>}
        <div>{children}</div>
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, hint, action }: { icon: LucideIcon; title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-card border border-dashed border-line-strong px-6 py-14 text-center">
      <Icon className="mb-2 size-6 text-ink-3" strokeWidth={1.5} />
      <div className="font-medium">{title}</div>
      {hint && <p className="max-w-sm text-xs text-ink-3">{hint}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
