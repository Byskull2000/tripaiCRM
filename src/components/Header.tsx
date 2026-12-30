import { useState } from 'react';
import { Bell, ChevronRight, Menu, Play, RefreshCw, Search } from 'lucide-react';
import { Logo } from './Logo';
import { navGroupOf, navItem } from './navigation';
import type { View } from './navigation';
import { Button, IconButton } from './ui/Button';
import { demoToast } from './ui/toast';

interface HeaderProps {
  activeView: View;
  unreadCount: number;
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onLiveDemo: () => void;
  onNavigate: (view: View) => void;
}

const shortcut = /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘K' : 'Ctrl K';

export function Header({ activeView, unreadCount, onOpenMenu, onOpenSearch, onLiveDemo, onNavigate }: HeaderProps) {
  const [syncing, setSyncing] = useState(false);
  const view = navItem(activeView);
  const Icon = view.icon;

  const sync = () => {
    setSyncing(true);
    setTimeout(() => { setSyncing(false); demoToast('All systems synced'); }, 900);
  };

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-white px-6 max-md:px-2">
      <IconButton icon={Menu} label="Open menu" onClick={onOpenMenu} className="md:hidden" />
      <div className="flex min-w-0 flex-1 items-center gap-2 text-sm">
        <span className="flex items-center gap-2 text-ink-3 max-lg:hidden"><Icon className="size-4" />{navGroupOf(activeView).label}<ChevronRight className="size-3.5" /></span>
        <span className="truncate font-medium max-md:hidden">{view.label}</span>
        <span className="flex items-center gap-2 text-base font-semibold tracking-[-0.02em] md:hidden"><Logo /><span className="max-[359px]:hidden">TripAI</span></span>
      </div>

      <button type="button" onClick={onOpenSearch} className="flex h-9 w-60 items-center gap-2 rounded-control bg-panel px-3 text-sm text-ink-3 ring-1 ring-line transition-colors ring-inset hover:bg-sunken max-lg:w-44 max-md:hidden">
        <Search className="size-3.5" />
        <span className="flex-1 truncate text-left">Search</span>
        <kbd className="rounded-md bg-white px-1.5 py-px font-sans text-2xs shadow-card ring-1 ring-line">{shortcut}</kbd>
      </button>
      <IconButton icon={Search} label="Search" onClick={onOpenSearch} className="md:hidden" />
      <IconButton icon={RefreshCw} label="Sync all systems" bordered spinning={syncing} disabled={syncing} onClick={sync} className="max-md:hidden" />
      <IconButton icon={Bell} label={unreadCount ? `${unreadCount} unread messages` : 'Messages'} bordered onClick={() => onNavigate('inbox')}>
        {unreadCount > 0 && <span className="absolute top-2 right-2.5 size-2 rounded-full bg-bad ring-2 ring-white" />}
      </IconButton>
      <Button variant="primary" icon={Play} onClick={onLiveDemo}>Live demo</Button>
    </header>
  );
}
