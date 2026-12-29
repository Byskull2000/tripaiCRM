import { createPortal } from 'react-dom';
import React, { useState, useMemo } from 'react';
import { Search, Grid, List, Car } from 'lucide-react';
import { vehicles } from '../data/mockData';
import type { Vehicle } from '../data/mockData';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

const statusBadge = (s: Vehicle['status']) => {
  const map = { available: 'success', reserved: 'warning', sold: 'danger', service: 'info' } as const;
  return <Badge variant={map[s]}>{s.charAt(0).toUpperCase() + s.slice(1)}</Badge>;
};

export const VehicleInventory: React.FC<{ initialSearch?: string }> = ({ initialSearch }) => {
  const [search, setSearch] = useState(initialSearch ?? '');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Vehicle | null>(null);
  const perPage = 24;

  const categories = ['all', ...Array.from(new Set(vehicles.map(v => v.category)))];
  const statuses = ['all', 'available', 'reserved', 'sold', 'service'];

  const filtered = useMemo(() => vehicles.filter(v => {
    const q = search.toLowerCase();
    const matchSearch = !q || v.make.toLowerCase().includes(q) || v.model.toLowerCase().includes(q) || v.color.toLowerCase().includes(q) || v.vin.toLowerCase().includes(q);
    const matchCat = category === 'all' || v.category === category;
    const matchStatus = status === 'all' || v.status === status;
    return matchSearch && matchCat && matchStatus;
  }), [search, category, status]);

  const paged = filtered.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.ceil(filtered.length / perPage);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Summary */}
      <div className="responsive-grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
        {[
          { label: 'Total Inventory', value: 354, color: '#1D6FA4' },
          { label: 'Available', value: vehicles.filter(v => v.status === 'available').length, color: '#2D8653' },
          { label: 'Reserved', value: vehicles.filter(v => v.status === 'reserved').length, color: '#B45309' },
          { label: 'Sold MTD', value: vehicles.filter(v => v.status === 'sold').length, color: '#6B4FA0' },
        ].map(item => (
          <Card key={item.label}>
            <div style={{ fontSize: 11, color: '#888', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{item.label}</div>
            <div style={{ fontSize: 30, fontWeight: 700, color: item.color }}>{item.value}</div>
          </Card>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#BBBBBB' }} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search make, model, VIN, color…"
            style={{ width: '100%', background: '#fff', border: '1px solid #D6D3CD', borderRadius: 7, padding: '7px 12px 7px 30px', color: '#1A1A1A', fontSize: 13 }} />
        </div>
        <select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}
          style={{ background: '#fff', border: '1px solid #D6D3CD', borderRadius: 7, padding: '7px 12px', color: '#1A1A1A', fontSize: 13 }}>
          {categories.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
        </select>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
          style={{ background: '#fff', border: '1px solid #D6D3CD', borderRadius: 7, padding: '7px 12px', color: '#1A1A1A', fontSize: 13 }}>
          {statuses.map(s => <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
        <div style={{ display: 'flex', gap: 2, border: '1px solid #D6D3CD', borderRadius: 7, overflow: 'hidden' }}>
          <button onClick={() => setView('grid')} style={{ padding: '7px 10px', border: 'none', background: view === 'grid' ? '#FDF1EF' : '#fff', color: view === 'grid' ? '#C0392B' : '#888', cursor: 'pointer' }}><Grid size={15} /></button>
          <button onClick={() => setView('list')} style={{ padding: '7px 10px', border: 'none', background: view === 'list' ? '#FDF1EF' : '#fff', color: view === 'list' ? '#C0392B' : '#888', cursor: 'pointer' }}><List size={15} /></button>
        </div>
        <span style={{ fontSize: 12, color: '#888', marginLeft: 'auto' }}>{filtered.length} vehicles</span>
      </div>

      {/* Grid View */}
      {view === 'grid' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
          {paged.map(v => (
            <Card key={v.id} hover onClick={() => setSelected(v)}>
              <div style={{ height: 130, background: 'linear-gradient(135deg, #F7F6F4, #EEECEA)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12, position: 'relative' }}>
                <Car size={44} style={{ color: '#D6D3CD' }} />
                <div style={{ position: 'absolute', top: 8, right: 8 }}>{statusBadge(v.status)}</div>
                <div style={{ position: 'absolute', bottom: 8, left: 8, fontSize: 10, color: '#888', background: 'rgba(255,255,255,0.8)', borderRadius: 5, padding: '2px 7px' }}>
                  {v.daysOnLot}d on lot
                </div>
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#1A1A1A', marginBottom: 2 }}>{v.year} {v.make} {v.model}</div>
              <div style={{ fontSize: 12, color: '#888', marginBottom: 10 }}>{v.trim} · {v.color}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#C0392B' }}>${v.price.toLocaleString()}</div>
                <div style={{ textAlign: 'right', fontSize: 11, color: '#AAAAAA' }}>
                  <div>{v.mileage.toLocaleString()} mi</div>
                  <div>{v.fuelType}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 10, background: '#EBF4FB', color: '#1D6FA4', padding: '2px 8px', borderRadius: 12, border: '1px solid #BDD7F0' }}>{v.category}</span>
                <span style={{ fontSize: 10, background: '#F0EFED', color: '#555', padding: '2px 8px', borderRadius: 12, border: '1px solid #E0DDD8' }}>{v.transmission}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <Card noPad>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #E8E6E2', background: '#FAFAF9' }}>
                  {['Vehicle','VIN','Color','Category','Fuel','Mileage','Price','Status','Days on Lot'].map(h => (
                    <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#888', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paged.map(v => (
                  <tr key={v.id} onClick={() => setSelected(v)} style={{ borderBottom: '1px solid #F5F4F2', cursor: 'pointer' }}
                    onMouseEnter={e => (e.currentTarget as HTMLTableRowElement).style.background = '#FAFAF9'}
                    onMouseLeave={e => (e.currentTarget as HTMLTableRowElement).style.background = 'transparent'}
                  >
                    <td style={{ padding: '10px 14px', fontWeight: 600, color: '#1A1A1A', whiteSpace: 'nowrap' }}>{v.year} {v.make} {v.model} {v.trim}</td>
                    <td style={{ padding: '10px 14px', color: '#888', fontSize: 11, fontFamily: 'monospace' }}>{v.vin}</td>
                    <td style={{ padding: '10px 14px', color: '#555' }}>{v.color}</td>
                    <td style={{ padding: '10px 14px' }}><span style={{ fontSize: 11, background: '#EBF4FB', color: '#1D6FA4', padding: '2px 8px', borderRadius: 12 }}>{v.category}</span></td>
                    <td style={{ padding: '10px 14px', color: '#555' }}>{v.fuelType}</td>
                    <td style={{ padding: '10px 14px', color: '#555' }}>{v.mileage.toLocaleString()}</td>
                    <td style={{ padding: '10px 14px', fontWeight: 700, color: '#C0392B' }}>${v.price.toLocaleString()}</td>
                    <td style={{ padding: '10px 14px' }}>{statusBadge(v.status)}</td>
                    <td style={{ padding: '10px 14px', color: v.daysOnLot > 60 ? '#C0392B' : '#888', fontWeight: v.daysOnLot > 60 ? 600 : 400 }}>{v.daysOnLot}d</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            style={{ padding: '6px 14px', borderRadius: 7, background: '#fff', border: '1px solid #D6D3CD', color: '#555', cursor: 'pointer', fontSize: 13, opacity: page === 1 ? 0.4 : 1 }}>← Prev</button>
          <span style={{ fontSize: 13, color: '#888' }}>Page {page} of {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            style={{ padding: '6px 14px', borderRadius: 7, background: '#fff', border: '1px solid #D6D3CD', color: '#555', cursor: 'pointer', fontSize: 13, opacity: page === totalPages ? 0.4 : 1 }}>Next →</button>
        </div>
      )}

      {/* shortcut: the close button is the only control; update focus handling if controls are added. */}
      {selected && createPortal(
        <dialog ref={element => { if (element && !element.open) element.showModal(); }} aria-label="Details" onClose={() => setSelected(null)}
          onClick={e => { if (e.target === e.currentTarget) setSelected(null); }}
          onKeyDown={e => { if (e.key === 'Tab') { e.preventDefault(); e.currentTarget.querySelector('button')?.focus(); } }}
          style={{ position: 'fixed', inset: 0, margin: 0, border: 0, width: '100%', height: '100%', maxWidth: 'none', maxHeight: 'none', background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div tabIndex={-1} ref={element => element?.focus()} onClick={e => e.stopPropagation()} style={{ background: '#fff', border: '1px solid #E8E6E2', borderRadius: 12, padding: 28, width: 500, maxWidth: '100%', maxHeight: 'calc(100dvh - 40px)', overflow: 'auto', animation: 'bounce-in 0.3s ease', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 19, fontWeight: 700, color: '#1A1A1A' }}>{selected.year} {selected.make} {selected.model}</div>
                <div style={{ fontSize: 12, color: '#888' }}>{selected.trim} · {selected.color}</div>
              </div>
              {statusBadge(selected.status)}
            </div>
            <div style={{ height: 140, background: 'linear-gradient(135deg,#F7F6F4,#EEECEA)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <Car size={56} style={{ color: '#D6D3CD' }} />
            </div>
            <div className="responsive-charts" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
              {[['Price', `$${selected.price.toLocaleString()}`], ['MSRP', `$${selected.msrp.toLocaleString()}`], ['Mileage', `${selected.mileage.toLocaleString()} mi`], ['Fuel', selected.fuelType], ['Transmission', selected.transmission], ['Category', selected.category], ['Days on Lot', `${selected.daysOnLot} days`], ['VIN', selected.vin]].map(([l, v]) => (
                <div key={String(l)} style={{ background: '#FAFAF9', border: '1px solid #F0EFED', borderRadius: 7, padding: '8px 12px' }}>
                  <div style={{ fontSize: 10, color: '#888', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>{l}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1A1A1A', fontFamily: l === 'VIN' ? 'monospace' : 'inherit' }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: '#888', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8 }}>Features</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {selected.features.map(f => (
                  <span key={f} style={{ fontSize: 11, background: '#EBF4FB', color: '#1D6FA4', padding: '3px 10px', borderRadius: 20, border: '1px solid #BDD7F0' }}>{f}</span>
                ))}
              </div>
            </div>
            <button onClick={() => setSelected(null)} style={{ width: '100%', background: '#fff', border: '1px solid #D6D3CD', color: '#555', borderRadius: 8, padding: '9px', fontWeight: 500, cursor: 'pointer', fontSize: 13 }}>Close</button>
          </div>
        </dialog>, document.body
      )}
    </div>
  );
};
