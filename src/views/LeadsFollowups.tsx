import React, { useState, useMemo } from 'react';
import { Phone, Mail, MessageSquare, Plus } from 'lucide-react';
import { leads } from '../data/mockData';
import type { Lead } from '../data/mockData';
import { Card } from '../components/ui/Card';
import { demoToast } from '../components/ui/toast';
import { useEscapeKey } from '../components/ui/useEscapeKey';

const statusColors: Record<Lead['status'], string> = {
  new:'#1D6FA4', contacted:'#B45309', qualified:'#2D8653', proposal:'#6B4FA0', won:'#2D8653', lost:'#C0392B',
};
const statusBg: Record<Lead['status'], string> = {
  new:'#EBF4FB', contacted:'#FEF3C7', qualified:'#EBF5EE', proposal:'#F3EEF8', won:'#EBF5EE', lost:'#FDF1EF',
};
const sourceIcons: Record<string,string> = {
  'Meta Ads':'📘','Google Ads':'🔍','NEO CONNECT':'⚡','Walk-in':'🚶','Referral':'🤝',
  'Website':'🌐','Phone':'📞','Amazon Ads':'🟡','Instagram':'📸','LinkedIn':'💼',
};

export const LeadsFollowups: React.FC<{ initialSearch?: string }> = ({ initialSearch }) => {
  const [search, setSearch] = useState(initialSearch ?? '');
  const [status, setStatus] = useState('all');
  const [source, setSource] = useState('all');
  const [view, setView] = useState<'table'|'kanban'>('table');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Lead | null>(null);
  useEscapeKey(() => setSelected(null), selected !== null);
  const perPage = 15;

  const kanbanCols: Lead['status'][] = ['new','contacted','qualified','proposal','won','lost'];
  const filtered = useMemo(() => leads.filter(l => {
    const q = search.toLowerCase();
    const matchSearch = !q || l.customerName.toLowerCase().includes(q) || l.vehicleInterest.toLowerCase().includes(q) || l.assignedTo.toLowerCase().includes(q);
    const matchStatus = status==='all' || l.status===status;
    const matchSource = source==='all' || l.source===source;
    return matchSearch && matchStatus && matchSource;
  }), [search, status, source]);

  const paged = filtered.slice((page-1)*perPage, page*perPage);
  const totalPages = Math.ceil(filtered.length/perPage);
  const sources = ['all', ...Array.from(new Set(leads.map(l => l.source)))];

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
      {/* Summary pills */}
      <div className="responsive-grid-6" style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:12 }}>
        {kanbanCols.map(s => {
          const count = leads.filter(l => l.status===s).length;
          return (
            <Card key={s} hover onClick={() => { setStatus(s); setView('table'); }}>
              <div style={{ fontSize:10, color:'#888', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.04em', marginBottom:4 }}>{s}</div>
              <div style={{ fontSize:24, fontWeight:700, color:statusColors[s] }}>{count}</div>
            </Card>
          );
        })}
      </div>

      {/* Controls */}
      <div style={{ display:'flex', gap:10, flexWrap:'wrap', alignItems:'center' }}>
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search leads…"
          style={{ background:'#fff', border:'1px solid #D6D3CD', borderRadius:7, padding:'7px 12px', color:'#1A1A1A', fontSize:13, width:220 }}/>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
          style={{ background:'#fff', border:'1px solid #D6D3CD', borderRadius:7, padding:'7px 12px', color:'#1A1A1A', fontSize:13 }}>
          <option value="all">All Statuses</option>
          {kanbanCols.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
        </select>
        <select value={source} onChange={e => { setSource(e.target.value); setPage(1); }}
          style={{ background:'#fff', border:'1px solid #D6D3CD', borderRadius:7, padding:'7px 12px', color:'#1A1A1A', fontSize:13 }}>
          {sources.map(s => <option key={s} value={s}>{s==='all' ? 'All Sources' : s}</option>)}
        </select>
        <div style={{ display:'flex', gap:1, border:'1px solid #D6D3CD', borderRadius:7, overflow:'hidden' }}>
          {(['table','kanban'] as const).map(v => (
            <button key={v} onClick={() => setView(v)} style={{
              padding:'6px 14px', border:'none', background: view===v ? '#FDF1EF' : '#fff',
              color: view===v ? '#C0392B' : '#888', fontSize:12, fontWeight:500, cursor:'pointer', textTransform:'capitalize',
            }}>{v}</button>
          ))}
        </div>
        <button onClick={() => demoToast('Add lead')} style={{ marginLeft:'auto', background:'#C0392B', color:'#fff', fontWeight:600, fontSize:13, padding:'7px 16px', borderRadius:7, border:'none', cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
          <Plus size={14}/> Add Lead
        </button>
        <span style={{ fontSize:12, color:'#888' }}>{filtered.length} leads</span>
      </div>

      {/* Table */}
      {view==='table' && (
        <>
          <Card noPad>
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                <thead>
                  <tr style={{ borderBottom:'1px solid #E8E6E2', background:'#FAFAF9' }}>
                    {['Customer','Vehicle Interest','Source','Assigned To','Score','Status','Budget','Last Contact','Actions'].map(h => (
                      <th key={h} style={{ padding:'9px 14px', textAlign:'left', fontSize:11, fontWeight:600, color:'#888', textTransform:'uppercase', letterSpacing:'0.04em', whiteSpace:'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paged.map(lead => (
                    <tr key={lead.id} style={{ borderBottom:'1px solid #F5F4F2' }}
                      onMouseEnter={e => (e.currentTarget as HTMLTableRowElement).style.background='#FAFAF9'}
                      onMouseLeave={e => (e.currentTarget as HTMLTableRowElement).style.background='transparent'}
                    >
                      <td style={{ padding:'10px 14px' }}>
                        <div style={{ fontWeight:600, color:'#1A1A1A', cursor:'pointer' }} onClick={() => setSelected(lead)}>{lead.customerName}</div>
                        <div style={{ fontSize:11, color:'#888' }}>{lead.email}</div>
                      </td>
                      <td style={{ padding:'10px 14px', color:'#555', maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{lead.vehicleInterest}</td>
                      <td style={{ padding:'10px 14px', fontSize:12, color:'#555' }}>{sourceIcons[lead.source]||'📌'} {lead.source}</td>
                      <td style={{ padding:'10px 14px', color:'#555', fontSize:12 }}>{lead.assignedTo}</td>
                      <td style={{ padding:'10px 14px' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                          <div style={{ width:32, height:3, background:'#F0EFED', borderRadius:2 }}>
                            <div style={{ height:'100%', width:`${lead.score}%`, background: lead.score>=80 ? '#2D8653' : lead.score>=60 ? '#B45309' : '#C0392B', borderRadius:2 }}/>
                          </div>
                          <span style={{ fontSize:12, fontWeight:700, color:'#1A1A1A' }}>{lead.score}</span>
                        </div>
                      </td>
                      <td style={{ padding:'10px 14px' }}>
                        <span style={{ fontSize:11, background:statusBg[lead.status], color:statusColors[lead.status], padding:'2px 8px', borderRadius:20, fontWeight:600, textTransform:'capitalize' }}>{lead.status}</span>
                      </td>
                      <td style={{ padding:'10px 14px', color:'#2D8653', fontWeight:600 }}>${(lead.budget/1000).toFixed(0)}K</td>
                      <td style={{ padding:'10px 14px', color:'#888', fontSize:12 }}>{lead.lastContact}</td>
                      <td style={{ padding:'10px 14px' }}>
                        <div style={{ display:'flex', gap:5 }}>
                          {[{ label: 'Call', Icon: Phone }, { label: 'Email', Icon: Mail }, { label: 'SMS', Icon: MessageSquare }].map(({ label, Icon }) => (
                            <button key={label} aria-label={`${label} ${lead.customerName}`} onClick={() => demoToast(`${label} ${lead.customerName}`)} style={{ background:'#fff', border:'1px solid #D6D3CD', borderRadius:5, padding:'4px 6px', cursor:'pointer', color:'#555', display:'flex', alignItems:'center', minWidth:32, minHeight:32, justifyContent:'center' }}><Icon size={12}/></button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          {totalPages > 1 && (
            <div style={{ display:'flex', gap:8, justifyContent:'center' }}>
              <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1} style={{ padding:'6px 14px', borderRadius:7, background:'#fff', border:'1px solid #D6D3CD', color:'#555', cursor:'pointer', fontSize:13, opacity: page===1 ? 0.4 : 1 }}>← Prev</button>
              <span style={{ fontSize:13, color:'#888', alignSelf:'center' }}>Page {page} of {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages} style={{ padding:'6px 14px', borderRadius:7, background:'#fff', border:'1px solid #D6D3CD', color:'#555', cursor:'pointer', fontSize:13, opacity: page===totalPages ? 0.4 : 1 }}>Next →</button>
            </div>
          )}
        </>
      )}

      {/* Kanban */}
      {view==='kanban' && (
        <div style={{ display:'flex', gap:12, overflowX:'auto', paddingBottom:8 }}>
          {kanbanCols.map(col => {
            const colLeads = leads.filter(l => l.status===col).slice(0,8);
            return (
              <div key={col} style={{ minWidth:200, flex:'0 0 200px' }}>
                <div style={{ display:'flex', alignItems:'center', gap:7, marginBottom:8, padding:'7px 10px', borderRadius:8, background:statusBg[col], border:`1px solid ${statusColors[col]}33` }}>
                  <div style={{ width:8, height:8, borderRadius:'50%', background:statusColors[col] }}/>
                  <span style={{ fontSize:12, fontWeight:600, color:statusColors[col], textTransform:'capitalize' }}>{col}</span>
                  <span style={{ marginLeft:'auto', fontSize:11, color:'#888' }}>{leads.filter(l=>l.status===col).length}</span>
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
                  {colLeads.map(lead => (
                    <div key={lead.id} onClick={() => setSelected(lead)} style={{
                      background:'#fff', border:'1px solid #E8E6E2', borderRadius:8, padding:'10px 12px', cursor:'pointer', transition:'all 0.12s',
                    }}
                      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor=statusColors[col]; (e.currentTarget as HTMLDivElement).style.boxShadow='0 2px 6px rgba(0,0,0,0.08)'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor='#E8E6E2'; (e.currentTarget as HTMLDivElement).style.boxShadow='none'; }}
                    >
                      <div style={{ fontSize:13, fontWeight:600, color:'#1A1A1A', marginBottom:3 }}>{lead.customerName}</div>
                      <div style={{ fontSize:11, color:'#888', marginBottom:5 }}>{lead.vehicleInterest}</div>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        <span style={{ fontSize:10, color:'#888' }}>{sourceIcons[lead.source]||'📌'} {lead.source}</span>
                        <span style={{ fontSize:11, fontWeight:700, color: lead.score>=80 ? '#2D8653' : '#B45309' }}>{lead.score}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.3)', zIndex:500, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}
          onClick={() => setSelected(null)}>
          <div role="dialog" aria-modal="true" aria-label="Details" onClick={e => e.stopPropagation()} style={{ background:'#fff', border:'1px solid #E8E6E2', borderRadius:12, padding:28, width:460, animation:'bounce-in 0.3s ease', boxShadow:'0 20px 60px rgba(0,0,0,0.15)', maxHeight:'80vh', overflow:'auto' }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:18 }}>
              <div>
                <div style={{ fontSize:19, fontWeight:700, color:'#1A1A1A' }}>{selected.customerName}</div>
                <div style={{ fontSize:12, color:'#888' }}>{selected.email} · {selected.phone}</div>
              </div>
              <span style={{ fontSize:11, background:statusBg[selected.status], color:statusColors[selected.status], padding:'4px 12px', borderRadius:20, fontWeight:700, alignSelf:'flex-start', textTransform:'capitalize' }}>{selected.status}</span>
            </div>
            <div className="responsive-charts" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:14 }}>
              {[['Vehicle Interest',selected.vehicleInterest],['Source',`${sourceIcons[selected.source]||''} ${selected.source}`],['Assigned To',selected.assignedTo],['Budget',`$${selected.budget.toLocaleString()}`],['Lead Score',`${selected.score}/100`],['Created',selected.createdAt],['Last Contact',selected.lastContact]].map(([l,v]) => (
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
              {[{ icon:<Phone size={12}/>, label:'Call' }, { icon:<Mail size={12}/>, label:'Email' }, { icon:<MessageSquare size={12}/>, label:'SMS' }].map(a => (
                <button key={a.label} onClick={() => demoToast(`${a.label} ${selected.customerName}`)} style={{ flex:1, background:'#fff', border:'1px solid #D6D3CD', color:'#555', borderRadius:8, padding:'8px', fontWeight:500, cursor:'pointer', fontSize:12, display:'flex', alignItems:'center', justifyContent:'center', gap:4 }}>{a.icon} {a.label}</button>
              ))}
            </div>
            <button onClick={() => setSelected(null)} style={{ marginTop:10, width:'100%', background:'transparent', border:'1px solid #E8E6E2', color:'#888', borderRadius:8, padding:'8px', cursor:'pointer', fontSize:13 }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};
