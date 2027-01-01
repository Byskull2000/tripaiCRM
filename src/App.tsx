import { useCallback, useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { CommandPalette } from './components/CommandPalette';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { LiveDemoModal } from './components/LiveDemoModal';
import { MobileNav } from './components/MobileNav';
import { Sidebar } from './components/Sidebar';
import { homeView, isSection, navItem, parseRoute, routePath } from './components/navigation';
import type { View } from './components/navigation';
import { Overlay } from './components/ui/Overlay';
import { ToastHost } from './components/ui/ToastHost';
import { ActivTrak } from './views/ActivTrak';
import { AIAssistant } from './views/AIAssistant';
import { Appointments } from './views/Appointments';
import { CustomerInbox } from './views/CustomerInbox';
import { DailyRound } from './views/DailyRound';
import { ExecutiveDashboard } from './views/ExecutiveDashboard';
import { IntegrationCenter } from './views/IntegrationCenter';
import { LeadsFollowups } from './views/LeadsFollowups';
import { ManagerGuide } from './views/ManagerGuide';
import { MarketingCenter } from './views/MarketingCenter';
import { SalespersonDashboard } from './views/SalespersonDashboard';
import { TeamPerformance } from './views/TeamPerformance';
import { UserManagement } from './views/UserManagement';
import { VehicleInventory } from './views/VehicleInventory';
import { messages } from './data/mockData';
import { pushPath, useHashPath, useScrollMemory } from './lib/history';
import { useMediaQuery } from './lib/useMediaQuery';

const unreadCount = messages.filter(m => !m.read).length;

type Layer = 'menu' | 'search' | 'demo' | null;

function App() {
  const { view: activeView, param: query } = parseRoute(useHashPath());
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 1100);
  /** Below 1024 px the full menu would squeeze the screen, so it opens on top of it. */
  const roomForMenu = useMediaQuery('(min-width: 1024px)');
  const [layer, setLayer] = useState<Layer>(null);

  // The window grew while the menu was open: the fixed sidebar takes over.
  if (layer === 'menu' && roomForMenu) setLayer(null);

  const closeLayer = useCallback(() => setLayer(null), []);

  /** Opens a screen; `search` fills its search box, or says which tab or decision to open. */
  const navigate = (view: View, param?: string) => {
    setLayer(null);
    pushPath(routePath({ view, param }), homeView);
  };
  const openSection = (section: string) => navigate(activeView, section);
  const scrollMemory = useScrollMemory(`${activeView}/${query ?? ''}`);

  useEffect(() => { document.title = `${navItem(activeView).label} · TripAI`; }, [activeView]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        // Only from the page itself: never on top of another open dialog.
        setLayer(l => (l === 'search' ? null : l ?? (document.querySelector('dialog[open]') ? null : 'search')));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const renderView = (): ReactElement => {
    switch (activeView) {
      case 'executive':        return <ExecutiveDashboard onNavigate={navigate} />;
      case 'round':            return <DailyRound onNavigate={navigate} initialId={query} />;
      case 'salesperson':      return <SalespersonDashboard initialSearch={query} />;
      case 'inventory':        return <VehicleInventory initial={query} onSection={openSection} />;
      case 'marketing':        return <MarketingCenter section={query} onSection={openSection} />;
      case 'inbox':            return <CustomerInbox />;
      case 'leads':            return <LeadsFollowups initialSearch={query} />;
      case 'appointments':     return <Appointments />;
      case 'ai-assistant':     return <AIAssistant />;
      case 'team-performance': return <TeamPerformance section={query} onSection={openSection} />;
      case 'integrations':     return <IntegrationCenter />;
      case 'manager-guide':    return <ManagerGuide onNavigate={navigate} />;
      case 'activtrak':        return <ActivTrak />;
      case 'users':            return <UserManagement />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-dvh overflow-hidden">
        <div className="max-md:hidden">
          <Sidebar activeView={activeView} onNavigate={navigate} collapsed={collapsed || !roomForMenu}
            onToggle={() => (roomForMenu ? setCollapsed(c => !c) : setLayer('menu'))} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            activeView={activeView}
            unreadCount={unreadCount}
            onOpenMenu={() => setLayer('menu')}
            onOpenSearch={() => setLayer('search')}
            onLiveDemo={() => setLayer('demo')}
            onNavigate={navigate}
          />
          {/* The key remounts the screen, so it plays its entrance and starts scrolled to the top. Tabs keep it. */}
          <main key={`${activeView}:${isSection(activeView, query) ? '' : query ?? ''}`} className="min-h-0 flex-1 overflow-y-auto" {...scrollMemory}>
            <div className="mx-auto max-w-360 p-6 max-md:p-4">
              <ErrorBoundary onReset={() => navigate(homeView)}>{renderView()}</ErrorBoundary>
            </div>
          </main>
          <MobileNav activeView={activeView} onNavigate={navigate} />
        </div>

        <AnimatePresence>
          {layer === 'menu' && (
            <Overlay key="menu" label="Menu" onClose={closeLayer} layout="justify-start" hidden={{ x: '-100%' }} panel="h-full w-72 max-w-[85vw]">
              <Sidebar activeView={activeView} onNavigate={navigate} onClose={closeLayer} />
            </Overlay>
          )}
          {layer === 'search' && <CommandPalette key="search" onClose={closeLayer} onSelect={navigate} />}
          {layer === 'demo' && <LiveDemoModal key="demo" onClose={closeLayer} />}
        </AnimatePresence>
        <ToastHost />
      </div>
    </MotionConfig>
  );
}

export default App;
