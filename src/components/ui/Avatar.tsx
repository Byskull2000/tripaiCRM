import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/cn';
import { initials } from '../../lib/format';
import type { StatusMeta } from '../../lib/status';
import { toneFill } from '../../lib/tone';

const sizes = {
  sm: 'size-6 text-[9px]',
  md: 'size-8 text-2xs',
  lg: 'size-11 text-sm',
};

interface AvatarProps { name: string; size?: keyof typeof sizes; status?: StatusMeta; className?: string }

/** A person: initials in a circle, with an optional presence dot. */
export function Avatar({ name, size = 'md', status, className }: AvatarProps) {
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <span aria-hidden className={cn('inline-flex items-center justify-center rounded-full bg-sunken font-semibold tracking-normal text-ink-2 ring-1 ring-ink/6 ring-inset', sizes[size])}>
        {initials(name)}
      </span>
      {status && (
        <span
          title={status.label}
          className={cn('absolute size-2.5 rounded-full ring-2 ring-white', size === 'lg' ? 'right-0 bottom-0.5' : '-right-0.5 -bottom-0.5', status.tone === 'neutral' ? 'bg-ink-3' : toneFill[status.tone])}
        />
      )}
    </span>
  );
}

export function AvatarStack({ names, max = 4 }: { names: string[]; max?: number }) {
  return (
    <span className="flex -space-x-2">
      {names.slice(0, max).map(n => <Avatar key={n} name={n} className="rounded-full ring-2 ring-white" />)}
    </span>
  );
}

const tileSizes = {
  md: 'size-9 rounded-tile text-sm [&_svg]:size-4',
  lg: 'size-11 rounded-[11px] text-lg [&_svg]:size-5',
};

interface TileProps { icon?: LucideIcon; letter?: string; size?: keyof typeof tileSizes; tone?: 'ink' | 'accent' | 'soft' }

/** A thing (vehicle, system, campaign): an icon or a letter in a rounded square. */
export function Tile({ icon: Icon, letter, size = 'md', tone = 'soft' }: TileProps) {
  return (
    <span aria-hidden className={cn(
      'inline-flex shrink-0 items-center justify-center font-semibold',
      tone === 'ink' ? 'bg-ink text-white' : tone === 'accent' ? 'bg-accent-soft text-accent-ink' : 'bg-panel text-ink-2 ring-1 ring-line ring-inset',
      tileSizes[size],
    )}>
      {Icon ? <Icon /> : letter}
    </span>
  );
}
