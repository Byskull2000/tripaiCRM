import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/cn';

interface CardProps {
  children: ReactNode;
  className?: string;
  /** Removes the inner padding, for tables and lists that reach the edges. */
  flush?: boolean;
  /** Lifts on hover. Combine with <CardButton> to make the whole card clickable. */
  interactive?: boolean;
}

export function Card({ children, className, flush, interactive }: CardProps) {
  return (
    <section
      className={cn(
        'relative min-w-0 rounded-card border border-line bg-white shadow-card',
        !flush && 'p-5 max-md:p-4',
        interactive && 'transition-[box-shadow,border-color,transform] duration-200 ease-soft hover:-translate-y-0.5 hover:border-line-strong hover:shadow-raised',
        className,
      )}
    >
      {children}
    </section>
  );
}

interface CardHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: LucideIcon;
  action?: ReactNode;
  /** For a `flush` card: the header brings its own padding. */
  inset?: boolean;
}

export function CardHeader({ title, subtitle, icon: Icon, action, inset }: CardHeaderProps) {
  return (
    <header className={cn('flex items-start justify-between gap-3', inset ? 'px-5 pt-4 pb-3 max-md:px-4' : 'mb-4')}>
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-base font-medium">
          {Icon && <Icon className="size-4 shrink-0 text-ink-2" />}
          <span>{title}</span>
        </h2>
        {subtitle && <p className="mt-0.5 text-xs text-ink-3">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

/**
 * A real button whose click area covers the whole <Card>. Other controls inside the card
 * need `relative z-10` to stay above it.
 */
export function CardButton({ onClick, children, className }: { onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button type="button" onClick={onClick} className={cn('text-left after:absolute after:inset-0 after:rounded-card', className)}>
      {children}
    </button>
  );
}
