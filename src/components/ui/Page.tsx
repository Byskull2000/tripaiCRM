import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface PageProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  /** The content fills the height of the window and scrolls inside (inbox, assistant). */
  fill?: boolean;
}

/** Frame of every screen: title, one-line summary, actions and the staggered entrance. */
export function Page({ title, description, actions, children, fill }: PageProps) {
  return (
    <div className={cn('stagger flex flex-col gap-5', fill && 'md:h-full')}>
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-50">
          <h1 className="text-2xl font-semibold">{title}</h1>
          {description && <p className="mt-0.5 text-base text-ink-3">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>
      {children}
    </div>
  );
}

/** Row of filters above a list. `end` is pushed to the right. */
export function Toolbar({ children, end, endOnDesktop }: { children: ReactNode; end?: ReactNode; /** On phones a control already shows what `end` says. */ endOnDesktop?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2 max-md:[&>[role=combobox]]:grow">
      {children}
      {end && <div className={cn('ml-auto flex items-center gap-3', endOnDesktop && 'max-md:hidden')}>{end}</div>}
    </div>
  );
}

/** "128 leads", "1 lead". Pass `many` when the plural is not just an added "s". */
export function Count({ value, one, many = `${one}s` }: { value: number; one: string; many?: string }) {
  return <span className="text-xs whitespace-nowrap text-ink-3 tabular-nums">{value} {value === 1 ? one : many}</span>;
}
