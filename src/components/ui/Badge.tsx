import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/cn';
import type { StatusMeta } from '../../lib/status';
import { toneSoft } from '../../lib/tone';
import type { Tone } from '../../lib/tone';

interface BadgeProps { tone?: Tone; icon?: LucideIcon; children: ReactNode; className?: string }

export function Badge({ tone = 'neutral', icon: Icon, children, className }: BadgeProps) {
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-2xs font-medium whitespace-nowrap', toneSoft[tone], className)}>
      {Icon && <Icon className="size-3" />}
      {children}
    </span>
  );
}

/** Badge for an entry of lib/status.ts; `note` adds a detail such as "12d". */
export function StatusBadge({ status, note }: { status: StatusMeta; note?: string }) {
  return <Badge tone={status.tone}>{note ? `${status.label} · ${note}` : status.label}</Badge>;
}

export function Tag({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center rounded-md bg-panel px-2 py-0.5 text-2xs text-ink-2 ring-1 ring-line ring-inset">{children}</span>;
}
