import { motion } from 'motion/react';
import { cn } from '../lib/cn';
import { mobileNavItems } from './navigation';
import type { View } from './navigation';
import { useNavCount } from './useNavCount';

/** Bottom bar on phones. */
export function MobileNav({ activeView, onNavigate }: { activeView: View; onNavigate: (view: View) => void }) {
  const countOf = useNavCount();
  return (
    <nav aria-label="Main screens" className="flex shrink-0 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      {mobileNavItems.map(item => {
        const active = item.id === activeView;
        const Icon = item.icon;
        return (
          <button key={item.id} type="button" onClick={() => onNavigate(item.id)} aria-current={active ? 'page' : undefined}
            className={cn('relative flex h-15 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-2xs focus-visible:-outline-offset-2', active ? 'font-medium text-ink' : 'text-ink-3')}>
            {active && <motion.span layoutId="mobile-nav" className="absolute inset-x-1.5 top-0 h-1 rounded-b-full bg-accent" />}
            <span className="relative">
              <Icon className={cn('size-5', active && 'text-accent')} strokeWidth={active ? 2.1 : 1.7} />
              {item.alert && !!countOf(item) && <span className="absolute -top-0.5 -right-1 size-2 rounded-full bg-accent ring-2 ring-white" />}
            </span>
            <span className="max-w-full truncate px-1">{item.shortLabel ?? item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
