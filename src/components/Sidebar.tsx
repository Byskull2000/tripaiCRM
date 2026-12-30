import { motion } from 'motion/react';
import { ChevronsUpDown, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { cn } from '../lib/cn';
import { allIntegrations } from '../data/integrations';
import { currentUser, navGroups } from './navigation';
import type { NavItem, View } from './navigation';
import { Logo } from './Logo';
import { useNavCount } from './useNavCount';
import { Avatar } from './ui/Avatar';
import { IconButton } from './ui/Button';
import { demoToast } from './ui/toast';

const connected = allIntegrations.filter(i => i.status === 'connected').length;

interface SidebarProps {
  activeView: View;
  onNavigate: (v: View) => void;
  /** Icons only. */
  collapsed?: boolean;
  onToggle?: () => void;
  /** Set when it is shown as the phone menu. */
  onClose?: () => void;
}

export function Sidebar({ activeView, onNavigate, collapsed = false, onToggle, onClose }: SidebarProps) {
  const countOf = useNavCount();

  const link = (item: NavItem) => {
    const count = countOf(item);
    const active = item.id === activeView;
    const Icon = item.icon;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onNavigate(item.id)}
        aria-current={active ? 'page' : undefined}
        title={collapsed ? item.label : undefined}
        aria-label={collapsed ? item.label : undefined}
        className={cn(
          'relative flex h-8.5 w-full items-center gap-2.5 rounded-control px-2.5 text-sm transition-colors focus-visible:-outline-offset-2 max-md:h-11',
          collapsed && 'justify-center',
          active ? 'font-medium text-ink' : 'text-ink-2 hover:bg-ink/4 hover:text-ink',
        )}
      >
        {active && (
          <motion.span layoutId={onClose ? 'nav-mobile' : 'nav'} transition={{ type: 'spring', stiffness: 500, damping: 42 }}
            className="absolute inset-0 rounded-control bg-white shadow-card ring-1 ring-ink/6" />
        )}
        <Icon className="relative size-4 shrink-0" strokeWidth={active ? 2.1 : 1.8} />
        {!collapsed && <span className="relative flex-1 truncate text-left">{item.label}</span>}
        {!collapsed && !!count && (
          <span className={cn('relative text-2xs tabular-nums', item.alert ? 'min-w-4.5 rounded-full bg-accent px-1.5 text-center font-medium text-white' : 'text-ink-3')}>{count}</span>
        )}
        {collapsed && item.alert && !!count && <span className="absolute top-1.5 right-2 size-1.5 rounded-full bg-accent" />}
      </button>
    );
  };

  return (
    <aside className={cn('flex h-full flex-col overflow-hidden bg-panel transition-[width] duration-300 ease-soft', onClose ? 'w-full' : collapsed ? 'w-16 border-r border-line' : 'w-60 border-r border-line')}>
      <div className={cn('flex items-center gap-2.5 px-4 pt-3.5 pb-3', collapsed && 'flex-col px-0')}>
        <Logo />
        {!collapsed && (
          <div className="min-w-0 flex-1 leading-tight">
            <div className="text-base font-semibold tracking-[-0.02em]">TripAI</div>
            <div className="text-2xs text-ink-3">{currentUser.company}</div>
          </div>
        )}
        {onToggle && <IconButton icon={collapsed ? PanelLeftOpen : PanelLeftClose} label={collapsed ? 'Expand menu' : 'Collapse menu'} onClick={onToggle} />}
        {onClose && <IconButton icon={X} label="Close menu" onClick={onClose} />}
      </div>

      <nav aria-label="Main" className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-3 py-2">
        {navGroups.map((g, i) => (
          <div key={g.label} className="space-y-0.5">
            {collapsed
              ? i > 0 && <div className="mx-2 mb-3 h-px bg-line-strong" />
              : <div className="px-2.5 pb-1 text-2xs text-ink-3">{g.label}</div>}
            {g.items.map(link)}
          </div>
        ))}
      </nav>

      <div className="space-y-2 p-3">
        {!collapsed && (
          <button type="button" onClick={() => onNavigate('integrations')} className="block w-full rounded-xl border border-line bg-white px-3 py-2.5 text-left shadow-card transition-colors hover:border-line-strong max-md:hidden [@media(max-height:760px)]:hidden">
            <span className="flex items-center gap-2 text-xs font-medium">
              <span className="relative flex size-1.5">
                <span className="absolute inset-0 animate-ping-soft rounded-full bg-good" />
                <span className="relative size-1.5 rounded-full bg-good" />
              </span>
              NEO CONNECT is in sync
            </span>
            <span className="mt-0.5 block text-2xs text-ink-3">{connected} of {allIntegrations.length} systems connected</span>
          </button>
        )}
        <button type="button" onClick={() => demoToast('Account settings')} title={collapsed ? currentUser.name : undefined}
          className={cn('flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition-colors hover:bg-ink/4', collapsed && 'justify-center')}>
          <Avatar name={currentUser.name} />
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-xs font-medium">{currentUser.name}</span>
                <span className="block truncate text-2xs text-ink-3">{currentUser.role}</span>
              </span>
              <ChevronsUpDown className="size-3.5 text-ink-3" />
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
