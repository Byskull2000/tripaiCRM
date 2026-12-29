import { useEffect, useRef, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { mobileNavItems } from './components/navigation';
import type { View } from './components/navigation';
import { Header } from './components/Header';
import { LiveDemoModal } from './components/LiveDemoModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastHost } from './components/ui/ToastHost';
import { ExecutiveDashboard } from './views/ExecutiveDashboard';
import { SalespersonDashboard } from './views/SalespersonDashboard';
import { VehicleInventory } from './views/VehicleInventory';
import { MarketingCenter } from './views/MarketingCenter';
import { CustomerInbox } from './views/CustomerInbox';
import { LeadsFollowups } from './views/LeadsFollowups';
import { Appointments } from './views/Appointments';
import { AIAssistant } from './views/AIAssistant';
import { TeamPerformance } from './views/TeamPerformance';
import { IntegrationCenter } from './views/IntegrationCenter';
import { ManagerGuide } from './views/ManagerGuide';
import { ActivTrak } from './views/ActivTrak';
import { UserManagement } from './views/UserManagement';
import { messages, vehicles, leads, salespeople } from './data/mockData';

const unreadCount = messages.filter(m => !m.read).length;

/** Header search: pick the screen that has a match, in this order: salespeople, leads, vehicles. */
function findSearchTarget(query: string): View | null {
  const q = query.toLowerCase();
  if (salespeople.some(s => s.name.toLowerCase().includes(q))) return 'salesperson';
  if (leads.some(l => l.customerName.toLowerCase().includes(q) || l.vehicleInterest.toLowerCase().includes(q))) return 'leads';
  if (vehicles.some(v => `${v.make} ${v.model} ${v.color} ${v.vin}`.toLowerCase().includes(q))) return 'inventory';
  return null;
}

function App() {
  const [activeView, setActiveView] = useState<View>('executive');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = mobileMenuRef.current;
    if (mobileMenuOpen && dialog && !dialog.open) dialog.showModal();
    if (!mobileMenuOpen && dialog?.open) dialog.close();
  }, [mobileMenuOpen]);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 769px)');
    const closeOnDesktop = () => { if (media.matches) setMobileMenuOpen(false); };
    media.addEventListener('change', closeOnDesktop);
    return () => media.removeEventListener('change', closeOnDesktop);
  }, []);
  const [showLiveDemo, setShowLiveDemo] = useState(false);
  const [search, setSearch] = useState<{ view: View; query: string } | null>(null);

  const navigate = (view: View) => { setMobileMenuOpen(false); setSearch(null); setActiveView(view); };
  const runSearch = (query: string) => {
    const view = findSearchTarget(query);
    if (!view) return false;
    setSearch({ view, query });
    setActiveView(view);
    return true;
  };
  const initialSearch = search?.view === activeView ? search.query : undefined;

  const renderView = () => {
    switch (activeView) {
      case 'executive':        return <ExecutiveDashboard onNavigate={navigate} />;
      case 'salesperson':      return <SalespersonDashboard initialSearch={initialSearch} />;
      case 'inventory':        return <VehicleInventory initialSearch={initialSearch} />;
      case 'marketing':        return <MarketingCenter />;
      case 'inbox':            return <CustomerInbox />;
      case 'leads':            return <LeadsFollowups initialSearch={initialSearch} />;
      case 'appointments':     return <Appointments />;
      case 'ai-assistant':     return <AIAssistant />;
      case 'team-performance': return <TeamPerformance />;
      case 'integrations':     return <IntegrationCenter />;
      case 'manager-guide':    return <ManagerGuide />;
      case 'activtrak':        return <ActivTrak />;
      case 'users':            return <UserManagement />;
      default:                 return <ExecutiveDashboard onNavigate={navigate} />;
    }
  };
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#F5F4F2' }}>
      <Sidebar
        activeView={activeView}
        onNavigate={navigate}
        collapsed={sidebarCollapsed}
      />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <Header
          activeView={activeView}
          onToggleSidebar={() => {
            if (window.matchMedia('(max-width: 768px)').matches) setMobileMenuOpen(true);
            else setSidebarCollapsed(c => !c);
          }}
          onLiveDemo={() => setShowLiveDemo(true)}
          onNavigate={navigate}
          onSearch={runSearch}
          unreadCount={unreadCount}
        />

        <main
          className="mobile-main-content"
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 16,
            background: '#F5F4F2',
          }}>
          <div className="animate-fade-in" key={`${activeView}:${initialSearch ?? ''}`} style={{ maxWidth: 1600, margin: '0 auto' }}>
            <ErrorBoundary onReset={() => navigate('executive')}>
              {renderView()}
            </ErrorBoundary>
          </div>
        </main>
      </div>

      <dialog ref={mobileMenuRef} className="mobile-menu" aria-label="Navigation menu" onClose={() => setMobileMenuOpen(false)}>
        <button className="mobile-menu-close" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu">×</button>
        <Sidebar activeView={activeView} onNavigate={navigate} collapsed={false} mobile />
      </dialog>

      {/* Mobile Bottom Navigation */}
      <nav className="bottom-nav" aria-label="Main">
        {mobileNavItems.map(item => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              aria-current={active ? 'page' : undefined}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
                flex: 1,
                padding: '6px 2px',
                background: 'transparent',
                border: 'none',
                color: active ? '#C0392B' : '#888',
                fontSize: 10,
                fontWeight: active ? 700 : 400,
                cursor: 'pointer',
                minHeight: 56,
                position: 'relative',
              }}
            >
              <span style={{ color: active ? '#C0392B' : item.iconColor, display: 'flex' }}>
                {item.icon}
              </span>
              <span style={{ fontSize: 9, lineHeight: 1.2, textAlign: 'center', maxWidth: 60, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.label}
              </span>
              {item.badge && (
                <span style={{
                  position: 'absolute', top: 4, right: '50%', transform: 'translateX(14px)',
                  background: '#C0392B', color: '#fff',
                  fontSize: 8, fontWeight: 700,
                  padding: '1px 4px', borderRadius: 10,
                  minWidth: 14, textAlign: 'center',
                }}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {showLiveDemo && <LiveDemoModal onClose={() => setShowLiveDemo(false)} />}
      <ToastHost />
    </div>
  );
}

export default App;
