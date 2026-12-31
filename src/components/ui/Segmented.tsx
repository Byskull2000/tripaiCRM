import { useId } from 'react';
import { motion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface SegmentedOption<T extends string> { value: T; label: string; icon?: LucideIcon; count?: number }

interface SegmentedProps<T extends string> {
  /** Describes the group to screen readers. */
  label: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/** Tabs, view switches and short filters. The selected pill slides between options. */
export function Segmented<T extends string>({ label, options, value, onChange, className }: SegmentedProps<T>) {
  const id = useId();
  return (
    <div role="group" aria-label={label} className={cn('slide-x flex max-w-full rounded-[11px] bg-sunken p-0.75 max-md:w-full', className)}>
      {options.map(o => {
        const selected = o.value === value;
        const Icon = o.icon;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={selected}
            onClick={e => { onChange(o.value); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }}
            className={cn(
              'relative flex h-7.5 grow items-center justify-center gap-1.5 rounded-tile px-3 text-xs font-medium whitespace-nowrap transition-colors focus-visible:-outline-offset-2 max-md:h-10 max-md:px-2',
              selected ? 'text-ink' : 'text-ink-3 hover:text-ink',
            )}
          >
            {selected && (
              <motion.span layoutId={id} transition={{ type: 'spring', stiffness: 500, damping: 40 }} className="absolute inset-0 rounded-tile bg-white shadow-card ring-1 ring-ink/6" />
            )}
            {Icon && <Icon className={cn('relative size-3.5', options.length > 3 && 'max-md:hidden')} />}
            <span className="relative">{o.label}</span>
            {o.count !== undefined && <span className="relative text-2xs text-ink-3 tabular-nums">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
