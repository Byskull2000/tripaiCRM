import React, { useState } from 'react';
import { Menu, Bell, Search, Play, RefreshCw, UserCircle } from 'lucide-react';
import type { View } from './navigation';
import { viewLabels } from './navigation';
import { demoToast, showToast } from './ui/toast';

interface HeaderProps {
  activeView: View;
  onToggleSidebar: () => void;
  onLiveDemo: () => void;
  onNavigate: (view: View) => void;
  /** Returns true if the query matched something and the app navigated to it. */
  onSearch: (query: string) => boolean;
  unreadCount: number;
}

const plainButton: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 6,
  background: '#FFFFFF', border: '1px solid #D6D3CD',
  borderRadius: 7, padding: '0 14px', minHeight: 40,
  color: '#555', fontSize: 13, fontWeight: 500, cursor: 'pointer',
  transition: 'background 0.15s', whiteSpace: 'nowrap',
};

export const Header: React.FC<HeaderProps> = ({ activeView, onToggleSidebar, onLiveDemo, onNavigate, onSearch, unreadCount }) => {
  const [searchVal, setSearchVal] = useState('');
  const [now] = useState(() => new Date());

  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const dayName = now.toLocaleDateString('en-US', { weekday: 'long' });
  const dateStr = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchVal.trim();
    if (!q) return;
    if (onSearch(q)) setSearchVal('');
    else showToast(`No vehicles, leads or salespeople match "${q}".`);
  };

  return (
    <header style={{
      height: 56,
      background: '#FFFFFF',
      borderBottom: '1px solid #E8E6E2',
      display: 'flex',
      alignItems: 'center',
      padding: '0 16px',
      gap: 10,
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <button
        onClick={onToggleSidebar}
        aria-label="Toggle menu"
        style={{ color: '#888', padding: '6px', borderRadius: 6, background: 'transparent', border: 'none', display: 'flex', cursor: 'pointer', transition: 'color 0.15s', minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
        onMouseEnter={e => (e.currentTarget.style.color = '#1A1A1A')}
        onMouseLeave={e => (e.currentTarget.style.color = '#888')}
      >
        <Menu size={18} />
      </button>

      <div style={{ flex: 1, minWidth: 0 }}>
        <h1 className="header-title" style={{ fontSize: 18, fontWeight: 700, color: '#1A1A1A', lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {greeting}, Jose
        </h1>
        <div className="header-subtitle" style={{ fontSize: 12, color: '#AAAAAA', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {dayName}, {dateStr} · {viewLabels[activeView]}
        </div>
      </div>

      {/* Search — hidden on mobile. Enter jumps to the matching screen with the search filled in. */}
      <form role="search" onSubmit={submitSearch} className="mobile-header-search" style={{ position: 'relative', width: 220 }}>
        <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#BBBBBB' }} />
        <input
          value={searchVal}
          onChange={e => setSearchVal(e.target.value)}
          placeholder="Search vehicles, leads… (Enter)"
          aria-label="Search vehicles, leads and salespeople"
          maxLength={60}
          style={{
            width: '100%',
            background: '#F7F6F4',
            border: '1px solid #E8E6E2',
            borderRadius: 7,
            padding: '7px 12px 7px 30px',
            color: '#1A1A1A',
            fontSize: 13,
          }}
        />
      </form>

      <button
        className="mobile-header-sync"
        onClick={() => demoToast('All integrations synced')}
        style={plainButton}
        onMouseEnter={e => (e.currentTarget.style.background = '#F7F6F4')}
        onMouseLeave={e => (e.currentTarget.style.background = '#FFFFFF')}
      >
        <RefreshCw size={14} /> Sync
      </button>

      <button
        className="mobile-header-account"
        onClick={() => demoToast('Account settings')}
        style={plainButton}
        onMouseEnter={e => (e.currentTarget.style.background = '#F7F6F4')}
        onMouseLeave={e => (e.currentTarget.style.background = '#FFFFFF')}
      >
        <UserCircle size={14} /> Account
      </button>

      <button
        onClick={onLiveDemo}
        className="animate-pulse"
        style={{
          display: 'flex', alignItems: 'center', gap: 7,
          background: '#C0392B',
          color: '#fff',
          fontWeight: 600,
          fontSize: 13,
          padding: '7px 14px',
          borderRadius: 7,
          border: 'none',
          cursor: 'pointer',
          transition: 'background 0.15s',
          boxShadow: '0 2px 8px rgba(192,57,43,0.35)',
          whiteSpace: 'nowrap',
          minHeight: 44,
        }}
        onMouseEnter={e => (e.currentTarget.style.background = '#A93226')}
        onMouseLeave={e => (e.currentTarget.style.background = '#C0392B')}
      >
        <Play size={13} fill="#fff" />
        Live Demo
      </button>

      <button
        onClick={() => onNavigate('inbox')}
        aria-label={unreadCount > 0 ? `${unreadCount} unread messages` : 'Messages'}
        style={{ position: 'relative', color: '#888', padding: 7, borderRadius: 6, background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
        onMouseEnter={e => (e.currentTarget.style.color = '#1A1A1A')}
        onMouseLeave={e => (e.currentTarget.style.color = '#888')}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: 3, right: 3,
            width: 15, height: 15, borderRadius: '50%',
            background: '#C0392B', color: '#fff',
            fontSize: 9, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>{unreadCount}</span>
        )}
      </button>

      <div title="Jose Gonzalez" style={{
        width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
        background: '#C0392B',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 700, fontSize: 11, color: '#fff',
      }}>JG</div>
    </header>
  );
};
