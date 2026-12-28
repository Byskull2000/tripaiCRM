import React, { useState } from 'react';
import { Calendar, Clock, Car, User, Phone, CheckCircle, XCircle, AlertCircle, Plus } from 'lucide-react';
import { appointments, localDate } from '../data/mockData';
import type { Appointment } from '../data/mockData';
import { Card } from '../components/ui/Card';
import { demoToast } from '../components/ui/toast';
import { useEscapeKey } from '../components/ui/useEscapeKey';

const typeColors: Record<Appointment['type'], string> = {
  'test-drive':'#1D6FA4', delivery:'#2D8653', service:'#B45309', consultation:'#6B4FA0',
};
const typeBg: Record<Appointment['type'], string> = {
  'test-drive':'#EBF4FB', delivery:'#EBF5EE', service:'#FEF3C7', consultation:'#F3EEF8',
};
const statusConfig: Record<Appointment['status'], { color:string; bg:string; icon:React.ReactNode }> = {
  confirmed: { color:'#2D8653', bg:'#EBF5EE', icon:<CheckCircle size={13}/> },
  pending:   { color:'#B45309', bg:'#FEF3C7', icon:<AlertCircle size={13}/> },
  cancelled: { color:'#C0392B', bg:'#FDF1EF', icon:<XCircle size={13}/> },
  completed: { color:'#6B4FA0', bg:'#F3EEF8', icon:<CheckCircle size={13}/> },
};

export const Appointments: React.FC = () => {
  const [view, setView] = useState<'list'|'calendar'>('list');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<Appointment | null>(null);
  useEscapeKey(() => setSelected(null), selected !== null);

  const [today] = useState(() => localDate());
  const [weekAhead] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 7); return localDate(d); });
  const todayAppts = appointments.filter(a => a.date===today);

  const filtered = filter==='all' ? appointments : appointments.filter(a => a.type===filter || a.status===filter);

  const [now] = useState(() => new Date());
  const year = now.getFullYear(), month = now.getMonth();
  const daysInMonth = new Date(year, month+1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const monthName = now.toLocaleString('default', { month:'long' });
  const apptDates = new Set(appointments.map(a => a.date));

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
      {/* Summary */}
      <div className="responsive-grid-4" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14 }}>
        {[
          { label:"Today's Appointments", value:todayAppts.length,                                               color:'#C0392B' },
          { label:'Upcoming (7 days)',    value:appointments.filter(a=>a.date>=today&&a.date<=weekAhead&&a.status!=='cancelled').length, color:'#2D8653' },
          { label:'Test Drives',          value:appointments.filter(a=>a.type==='test-drive').length,            color:'#1D6FA4' },
          { label:'Confirmed',            value:appointments.filter(a=>a.status==='confirmed').length,           color:'#6B4FA0' },
        ].map(item => (
          <Card key={item.label}>
            <div style={{ fontSize:11, color:'#888', fontWeight:600, marginBottom:6, textTransform:'uppercase', letterSpacing:'0.04em' }}>{item.label}</div>
            <div style={{ fontSize:30, fontWeight:700, color:item.color }}>{item.value}</div>
          </Card>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap' }}>
        <div style={{ display:'flex', gap:1, border:'1px solid #D6D3CD', borderRadius:7, overflow:'hidden' }}>
          {(['list','calendar'] as const).map(v => (
            <button key={v} onClick={() => setView(v)} style={{ padding:'7px 16px', border:'none', background: view===v ? '#FDF1EF' : '#fff', color: view===v ? '#C0392B' : '#888', fontSize:12, fontWeight:500, cursor:'pointer', textTransform:'capitalize' }}>{v==='list' ? 'List View' : 'Calendar'}</button>
          ))}
        </div>
        {['all','test-drive','delivery','service','consultation','confirmed','pending'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding:'5px 12px', borderRadius:7, border:`1px solid ${filter===f ? '#F5C6BE' : '#D6D3CD'}`,
            background: filter===f ? '#FDF1EF' : '#fff', color: filter===f ? '#C0392B' : '#555',
            fontSize:11, fontWeight:500, cursor:'pointer', textTransform:'capitalize',
          }}>
            {f==='all' ? 'All' : f.replace('-',' ')}
          </button>
        ))}
        <button onClick={() => demoToast('Create appointment')} style={{ marginLeft:'auto', background:'#C0392B', color:'#fff', fontWeight:600, fontSize:13, padding:'7px 16px', borderRadius:7, border:'none', cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
          <Plus size={14}/> New Appointment
        </button>
      </div>

      {/* List */}
      {view==='list' && (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {filtered.map(appt => {
            const sc = statusConfig[appt.status];
            const tc = typeColors[appt.type];
            const tb = typeBg[appt.type];
            const isToday = appt.date===today;
            return (
              <Card key={appt.id} hover onClick={() => setSelected(appt)}
                style={{ borderLeft: isToday ? `3px solid ${tc}` : '1px solid #E8E6E2' }}>
                <div style={{ display:'flex', alignItems:'center', gap:14, flexWrap:'wrap' }}>
                  <div style={{ width:44, height:44, borderRadius:10, background:tb, border:`1px solid ${tc}30`, display:'flex', alignItems:'center', justifyContent:'center', color:tc, flexShrink:0 }}>
                    {appt.type==='test-drive' ? <Car size={20}/> : appt.type==='delivery' ? <CheckCircle size={20}/> : appt.type==='service' ? <AlertCircle size={20}/> : <User size={20}/>}
                  </div>
                  <div style={{ flex:1, minWidth:200 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:3 }}>
                      <span style={{ fontSize:14, fontWeight:600, color:'#1A1A1A' }}>{appt.customerName}</span>
                      {isToday && <span style={{ fontSize:10, background:'#FDF1EF', color:'#C0392B', padding:'2px 8px', borderRadius:20, fontWeight:700, border:'1px solid #F5C6BE' }}>TODAY</span>}
                    </div>
                    <div style={{ fontSize:12, color:'#555', marginBottom:4 }}>{appt.vehicle}</div>
                    <div style={{ display:'flex', gap:14, fontSize:11, color:'#888', flexWrap:'wrap' }}>
                      <span style={{ display:'flex', alignItems:'center', gap:3 }}><Calendar size={10}/> {appt.date}</span>
                      <span style={{ display:'flex', alignItems:'center', gap:3 }}><Clock size={10}/> {appt.time}</span>
                      <span style={{ display:'flex', alignItems:'center', gap:3 }}><User size={10}/> {appt.salesperson}</span>
                      <span style={{ display:'flex', alignItems:'center', gap:3 }}><Phone size={10}/> {appt.phone}</span>
                    </div>
                  </div>
                  <div style={{ display:'flex', flexDirection:'column', gap:6, alignItems:'flex-end' }}>
                    <span style={{ fontSize:11, background:tb, color:tc, padding:'3px 10px', borderRadius:20, border:`1px solid ${tc}30`, fontWeight:600, textTransform:'capitalize' }}>
                      {appt.type.replace('-',' ')}
                    </span>
                    <span style={{ fontSize:11, background:sc.bg, color:sc.color, padding:'3px 10px', borderRadius:20, fontWeight:600, display:'flex', alignItems:'center', gap:3, textTransform:'capitalize' }}>
                      {sc.icon} {appt.status}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Calendar */}
      {view==='calendar' && (
        <Card>
          <div style={{ marginBottom:14, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h3 style={{ fontSize:15, fontWeight:600, color:'#1A1A1A' }}>{monthName} {year}</h3>
            <span style={{ fontSize:12, color:'#888' }}>Dots = appointments</span>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:4, marginBottom:8 }}>
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
              <div key={d} style={{ textAlign:'center', fontSize:11, fontWeight:600, color:'#888', padding:'4px 0' }}>{d}</div>
            ))}
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:4 }}>
            {Array.from({ length:firstDay }, (_,i) => <div key={`e${i}`}/>)}
            {Array.from({ length:daysInMonth }, (_,i) => {
              const day = i+1;
              const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
              const hasAppt = apptDates.has(dateStr);
              const isToday = dateStr===today;
              return (
                <div key={day} style={{ aspectRatio:'1', borderRadius:7, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:2, background: isToday ? '#FDF1EF' : hasAppt ? '#F7F6F4' : '#FAFAF9', border:`1px solid ${isToday ? '#F5C6BE' : '#E8E6E2'}`, cursor: hasAppt ? 'pointer' : 'default' }}>
                  <span style={{ fontSize:13, fontWeight: isToday ? 700 : 400, color: isToday ? '#C0392B' : '#1A1A1A' }}>{day}</span>
                  {hasAppt && <div style={{ width:5, height:5, borderRadius:'50%', background:'#C0392B' }}/>}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Detail Modal */}
      {selected && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.3)', zIndex:500, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}
          onClick={() => setSelected(null)}>
          <div role="dialog" aria-modal="true" aria-label="Details" onClick={e => e.stopPropagation()} style={{ background:'#fff', border:'1px solid #E8E6E2', borderRadius:12, padding:28, width:440, animation:'bounce-in 0.3s ease', boxShadow:'0 20px 60px rgba(0,0,0,0.15)' }}>
            <div style={{ marginBottom:18 }}>
              <div style={{ fontSize:19, fontWeight:700, color:'#1A1A1A', marginBottom:6 }}>{selected.customerName}</div>
              <div style={{ display:'flex', gap:8 }}>
                <span style={{ fontSize:11, background:typeBg[selected.type], color:typeColors[selected.type], padding:'3px 10px', borderRadius:20, fontWeight:600, textTransform:'capitalize' }}>{selected.type.replace('-',' ')}</span>
                <span style={{ fontSize:11, background:statusConfig[selected.status].bg, color:statusConfig[selected.status].color, padding:'3px 10px', borderRadius:20, fontWeight:600, textTransform:'capitalize' }}>{selected.status}</span>
              </div>
            </div>
            <div className="responsive-charts" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:14 }}>
              {[['Date',selected.date],['Time',selected.time],['Salesperson',selected.salesperson],['Phone',selected.phone],['Vehicle',selected.vehicle]].map(([l,v]) => (
                <div key={String(l)} style={{ background:'#FAFAF9', border:'1px solid #F0EFED', borderRadius:7, padding:'8px 12px' }}>
                  <div style={{ fontSize:10, color:'#888', textTransform:'uppercase', letterSpacing:'0.04em', marginBottom:2 }}>{l}</div>
                  <div style={{ fontSize:13, fontWeight:600, color:'#1A1A1A' }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ background:'#FAFAF9', border:'1px solid #F0EFED', borderRadius:7, padding:'10px 12px', marginBottom:14 }}>
              <div style={{ fontSize:10, color:'#888', textTransform:'uppercase', letterSpacing:'0.04em', marginBottom:4 }}>Notes</div>
              <div style={{ fontSize:13, color:'#555' }}>{selected.notes}</div>
            </div>
            <div style={{ display:'flex', gap:8 }}>
              <button onClick={() => demoToast('Appointment confirmed')} style={{ flex:1, background:'#EBF5EE', border:'1px solid #BDE3CB', color:'#2D8653', borderRadius:8, padding:'8px', fontWeight:600, cursor:'pointer', fontSize:12 }}>✓ Confirm</button>
              <button onClick={() => demoToast('Appointment cancelled')} style={{ flex:1, background:'#FDF1EF', border:'1px solid #F5C6BE', color:'#C0392B', borderRadius:8, padding:'8px', fontWeight:600, cursor:'pointer', fontSize:12 }}>✕ Cancel</button>
              <button onClick={() => setSelected(null)} style={{ flex:1, background:'#fff', border:'1px solid #D6D3CD', color:'#555', borderRadius:8, padding:'8px', fontWeight:500, cursor:'pointer', fontSize:12 }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
