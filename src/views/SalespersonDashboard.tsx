import { createPortal } from 'react-dom';
import React, { useState } from 'react';
import { Phone, Mail, TrendingUp, Target, Star } from 'lucide-react';
import { salespeople } from '../data/mockData';
import { Card } from '../components/ui/Card';
import { demoToast } from '../components/ui/toast';

const statusConfig = {
  active:          { label: 'Active',         color: '#2D8653', bg: '#EBF5EE', border: '#BDE3CB' },
  'with-customer': { label: 'With Customer',  color: '#B45309', bg: '#FEF3C7', border: '#FCD34D' },
  break:           { label: 'On Break',       color: '#888888', bg: '#F0EFED', border: '#E0DDD8' },
  offline:         { label: 'Offline',        color: '#C0392B', bg: '#FDF1EF', border: '#F5C6BE' },
};

export const SalespersonDashboard: React.FC<{ initialSearch?: string }> = ({ initialSearch }) => {
  const [search, setSearch] = useState(initialSearch ?? '');
  const [filter, setFilter] = useState<string>('all');
  const [selected, setSelected] = useState<typeof salespeople[0] | null>(null);

  const filtered = salespeople.filter(sp => {
    const matchSearch = sp.name.toLowerCase().includes(search.toLowerCase()) || sp.region.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || sp.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Summary */}
      <div className="responsive-grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
        {[
          { label: 'Total Salespeople', value: 45, color: '#1D6FA4' },
          { label: 'Active Now', value: salespeople.filter(s => s.status === 'active').length, color: '#2D8653' },
          { label: 'With Customer', value: salespeople.filter(s => s.status === 'with-customer').length, color: '#B45309' },
          { label: 'Offline', value: salespeople.filter(s => s.status === 'offline').length, color: '#C0392B' },
        ].map(item => (
          <Card key={item.label}>
            <div style={{ fontSize: 11, color: '#888', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{item.label}</div>
            <div style={{ fontSize: 30, fontWeight: 700, color: item.color }}>{item.value}</div>
          </Card>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or region…"
          style={{ background: '#fff', border: '1px solid #D6D3CD', borderRadius: 7, padding: '7px 12px', color: '#1A1A1A', fontSize: 13, width: 240 }} />
        {['all','active','with-customer','break','offline'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '6px 14px', borderRadius: 7, fontSize: 12, fontWeight: 500, cursor: 'pointer', textTransform: 'capitalize',
            background: filter === f ? '#FDF1EF' : '#fff',
            border: `1px solid ${filter === f ? '#F5C6BE' : '#D6D3CD'}`,
            color: filter === f ? '#C0392B' : '#555',
          }}>
            {f === 'all' ? 'All' : f.replace('-', ' ')}
          </button>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: 12, color: '#888' }}>{filtered.length} salespeople</span>
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
        {filtered.map(sp => {
          const sc = statusConfig[sp.status];
          return (
            <Card key={sp.id} hover onClick={() => setSelected(sp)}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 12 }}>
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <div style={{ width: 42, height: 42, borderRadius: '50%', background: '#FDF1EF', border: '2px solid #F5C6BE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, color: '#C0392B' }}>
                    {sp.name.split(' ').map(n => n[0]).join('').slice(0,2)}
                  </div>
                  <div style={{ position: 'absolute', bottom: 0, right: 0, width: 11, height: 11, borderRadius: '50%', background: sc.color, border: '2px solid #fff' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1A1A1A', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sp.name}</div>
                  <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>{sp.region}</div>
                  <span style={{ fontSize: 10, fontWeight: 600, color: sc.color, background: sc.bg, padding: '2px 8px', borderRadius: 12, border: `1px solid ${sc.border}` }}>
                    {sc.label}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: '#BBBBBB', fontWeight: 600 }}>#{sp.rank}</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  { label: 'Sales MTD',  value: sp.salesMTD,                       icon: <TrendingUp size={11} />, color: '#C0392B' },
                  { label: 'Conv. Rate', value: `${sp.conversionRate}%`,            icon: <Target size={11} />,    color: '#2D8653' },
                  { label: 'Leads',      value: sp.leadsAssigned,                   icon: <Star size={11} />,      color: '#B45309' },
                  { label: 'Avg Deal',   value: `$${(sp.avgDealValue/1000).toFixed(0)}K`, icon: <TrendingUp size={11} />, color: '#1D6FA4' },
                ].map(stat => (
                  <div key={stat.label} style={{ background: '#FAFAF9', borderRadius: 6, padding: '7px 9px', border: '1px solid #F0EFED' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 10, color: '#888', marginBottom: 2 }}>
                      <span style={{ color: stat.color }}>{stat.icon}</span>{stat.label}
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: stat.color }}>{stat.value}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <button onClick={() => demoToast(`Calling ${sp.name}`)} style={{ flex: 1, background: '#fff', border: '1px solid #D6D3CD', borderRadius: 6, padding: '5px', color: '#555', fontSize: 11, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, cursor: 'pointer', transition: 'background 0.12s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#F7F6F4')}
                  onMouseLeave={e => (e.currentTarget.style.background = '#fff')}
                ><Phone size={11} /> Call</button>
                <button onClick={() => demoToast(`Emailing ${sp.name}`)} style={{ flex: 1, background: '#fff', border: '1px solid #D6D3CD', borderRadius: 6, padding: '5px', color: '#555', fontSize: 11, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, cursor: 'pointer', transition: 'background 0.12s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#F7F6F4')}
                  onMouseLeave={e => (e.currentTarget.style.background = '#fff')}
                ><Mail size={11} /> Email</button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* shortcut: the close button is the only control; update focus handling if controls are added. */}
      {selected && createPortal(
        <dialog ref={element => { if (element && !element.open) element.showModal(); }} aria-label="Details" onClose={() => setSelected(null)}
          onClick={e => { if (e.target === e.currentTarget) setSelected(null); }}
          onKeyDown={e => { if (e.key === 'Tab') { e.preventDefault(); e.currentTarget.querySelector('button')?.focus(); } }}
          style={{ position: 'fixed', inset: 0, margin: 0, border: 0, width: '100%', height: '100%', maxWidth: 'none', maxHeight: 'none', background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div tabIndex={-1} ref={element => element?.focus()} onClick={e => e.stopPropagation()} style={{ background: '#fff', border: '1px solid #E8E6E2', borderRadius: 12, padding: 28, width: 400, maxWidth: '100%', maxHeight: 'calc(100dvh - 40px)', overflow: 'auto', animation: 'bounce-in 0.3s ease', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#FDF1EF', border: '2px solid #F5C6BE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18, color: '#C0392B' }}>
                {selected.name.split(' ').map(n => n[0]).join('').slice(0,2)}
              </div>
              <div>
                <div style={{ fontSize: 17, fontWeight: 700, color: '#1A1A1A' }}>{selected.name}</div>
                <div style={{ fontSize: 12, color: '#888' }}>{selected.email}</div>
                <div style={{ fontSize: 12, color: '#888' }}>{selected.phone}</div>
              </div>
            </div>
            <div className="responsive-charts" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { l: 'Sales MTD', v: `${selected.salesMTD} units` },
                { l: 'Sales YTD', v: `${selected.salesYTD} units` },
                { l: 'Conversion Rate', v: `${selected.conversionRate}%` },
                { l: 'Avg Deal Value', v: `$${selected.avgDealValue.toLocaleString()}` },
                { l: 'Leads Assigned', v: String(selected.leadsAssigned) },
                { l: 'Region', v: selected.region },
              ].map(item => (
                <div key={item.l} style={{ background: '#FAFAF9', border: '1px solid #F0EFED', borderRadius: 7, padding: '9px 12px' }}>
                  <div style={{ fontSize: 10, color: '#888', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 3 }}>{item.l}</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#C0392B' }}>{item.v}</div>
                </div>
              ))}
            </div>
            <button onClick={() => setSelected(null)} style={{ marginTop: 16, width: '100%', background: '#fff', border: '1px solid #D6D3CD', color: '#555', borderRadius: 8, padding: '9px', fontWeight: 500, cursor: 'pointer', fontSize: 13 }}>Close</button>
          </div>
        </dialog>, document.body
      )}
    </div>
  );
};
