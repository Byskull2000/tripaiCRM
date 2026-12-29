import React from 'react';
import { navItems } from './navigation';
import type { View } from './navigation';

interface SidebarProps {
  activeView: View;
  onNavigate: (v: View) => void;
  collapsed: boolean;
  mobile?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, onNavigate, collapsed, mobile = false }) => {
  return (
    <aside
      className={mobile ? "mobile-sidebar" : "desktop-sidebar"}
      style={{
        width: collapsed ? 56 : 220,
        minWidth: collapsed ? 56 : 220,
        background: '#FFFFFF',
        borderRight: '1px solid #E8E6E2',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s ease, min-width 0.25s ease',
        overflow: 'hidden',
        zIndex: 10,
      }}>
      {/* Logo area */}
      <div style={{
        padding: collapsed ? '16px 12px' : '16px 20px',
        borderBottom: '1px solid #E8E6E2',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        minHeight: 64,
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0,
        }}>
          <div style={{
            width: 30, height: 30,
            background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
            borderRadius: '6px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 800, fontSize: 11, color: '#fff',
            flexShrink: 0,
          }}>M</div>
          {!collapsed && (
            <div>
              <div style={{ fontSize: 9, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.08em', lineHeight: 1 }}>MEI GROUP USA</div>
            </div>
          )}
        </div>
        {!collapsed && (
          <div style={{
            marginLeft: 4,
            fontWeight: 800, fontSize: 17,
            background: 'linear-gradient(90deg, #C0392B, #E8503A)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.01em',
          }}>
            TripAI
          </div>
        )}
      </div>

      {!collapsed && (
        <div style={{ padding: '12px 20px 4px', fontSize: 10, fontWeight: 700, color: '#AAAAAA', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          SALES
        </div>
      )}

      {/* Nav */}
      <nav style={{ flex: 1, padding: '4px 8px', display: 'flex', flexDirection: 'column', gap: 1, overflowY: 'auto' }}>
        {navItems.map(item => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              title={collapsed ? item.label : undefined}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: collapsed ? '9px' : '8px 12px',
                borderRadius: '7px',
                background: active ? '#FDF1EF' : 'transparent',
                border: 'none',
                color: active ? '#C0392B' : '#555555',
                fontWeight: active ? 600 : 400,
                fontSize: 13,
                cursor: 'pointer',
                transition: 'all 0.12s ease',
                textAlign: 'left',
                whiteSpace: 'nowrap',
                justifyContent: collapsed ? 'center' : 'flex-start',
                borderLeft: active ? '3px solid #C0392B' : '3px solid transparent',
                minHeight: 44,
              }}
              onMouseEnter={e => {
                if (!active) {
                  (e.currentTarget as HTMLButtonElement).style.background = '#F7F6F4';
                  (e.currentTarget as HTMLButtonElement).style.color = '#1A1A1A';
                }
              }}
              onMouseLeave={e => {
                if (!active) {
                  (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                  (e.currentTarget as HTMLButtonElement).style.color = '#555555';
                }
              }}
            >
              <span style={{
                flexShrink: 0,
                color: active ? '#C0392B' : item.iconColor,
                display: 'flex', alignItems: 'center',
              }}>
                {item.icon}
              </span>
              {!collapsed && <span style={{ flex: 1 }}>{item.label}</span>}
              {!collapsed && item.badge && (
                <span style={{
                  background: active ? '#F5C6BE' : '#F0EFED',
                  color: active ? '#C0392B' : '#888888',
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: '10px',
                  minWidth: 20,
                  textAlign: 'center',
                }}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User footer — Jose Gonzalez */}
      {!collapsed && (
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid #E8E6E2',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: '#C0392B',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 12, color: '#fff',
            flexShrink: 0,
          }}>JG</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#1A1A1A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Jose Gonzalez</div>
            <div style={{ fontSize: 10, color: '#AAAAAA' }}>Day-to-Day Manager</div>
          </div>
          <div style={{ color: '#AAAAAA', cursor: 'pointer', fontSize: 14 }}>↗</div>
        </div>
      )}
    </aside>
  );
};
