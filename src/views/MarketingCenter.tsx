import React, { useState } from 'react';
import { TrendingUp, Eye, MousePointer, DollarSign, Play, Pause, Settings, Plus } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { demoToast } from '../components/ui/toast';

interface Campaign {
  id: string; name: string; platform: string; status: 'active'|'paused'|'draft'|'completed';
  budget: number; spent: number; impressions: number; clicks: number; leads: number; cpl: number; startDate: string; color: string;
}

const campaigns: Campaign[] = [
  { id:'1', name:'Toyota RAV4 — Northeast Spring',  platform:'Meta',         status:'active',    budget:5000, spent:3240, impressions:142800, clicks:4570, leads:34, cpl:95,  startDate:'2025-05-01', color:'#4267B2' },
  { id:'2', name:'BMW X5 Luxury Campaign',           platform:'Google',       status:'active',    budget:8000, spent:5610, impressions:89200,  clicks:2140, leads:18, cpl:311, startDate:'2025-04-15', color:'#1D6FA4' },
  { id:'3', name:'Ford F-150 Truck Owners',          platform:'Meta',         status:'active',    budget:4500, spent:2890, impressions:198400, clicks:6720, leads:29, cpl:99,  startDate:'2025-05-10', color:'#4267B2' },
  { id:'4', name:'Tesla EV Lead Gen',                platform:'Google',       status:'paused',    budget:6000, spent:1200, impressions:44000,  clicks:980,  leads:8,  cpl:150, startDate:'2025-05-18', color:'#1D6FA4' },
  { id:'5', name:'NEO CONNECT Retargeting',          platform:'NEO CONNECT',  status:'active',    budget:3000, spent:1800, impressions:62000,  clicks:3100, leads:22, cpl:81,  startDate:'2025-05-05', color:'#C0392B' },
  { id:'6', name:'Mercedes GLE Instagram',           platform:'Instagram',    status:'active',    budget:3500, spent:2100, impressions:115000, clicks:3450, leads:15, cpl:140, startDate:'2025-04-28', color:'#E1306C' },
  { id:'7', name:'Amazon Conquest Campaign',         platform:'Amazon',       status:'active',    budget:7000, spent:4200, impressions:320000, clicks:8900, leads:41, cpl:102, startDate:'2025-05-01', color:'#B45309' },
  { id:'8', name:'Trade-In Leads — All Makes',       platform:'Meta',         status:'completed', budget:2500, spent:2500, impressions:78000,  clicks:2340, leads:19, cpl:131, startDate:'2025-04-01', color:'#4267B2' },
];

const fbCampaigns = [
  { id:'fb1', name:'2025 Toyota RAV4 — Lead Gen',     status:'active',   impressions:142800, reach:98400,  clicks:4570, ctr:3.20, cpl:95,  leads:34, spend:3240, objective:'Lead Generation' },
  { id:'fb2', name:'Ford F-150 Truck Conquest',       status:'active',   impressions:198400, reach:134200, clicks:6720, ctr:3.39, cpl:99,  leads:29, spend:2890, objective:'Lead Generation' },
  { id:'fb3', name:'Trade-In Value — All Makes',      status:'completed',impressions:78000,  reach:52100,  clicks:2340, ctr:3.00, cpl:131, leads:19, spend:2500, objective:'Traffic' },
  { id:'fb4', name:'MEI Group Brand Awareness',       status:'active',   impressions:310000, reach:201000, clicks:3100, ctr:1.00, cpl:0,   leads:0,  spend:1200, objective:'Brand Awareness' },
  { id:'fb5', name:'Summer SUV Clearance Event',      status:'paused',   impressions:44000,  reach:31000,  clicks:880,  ctr:2.00, cpl:150, leads:6,  spend:900,  objective:'Lead Generation' },
];

const platformIcons: Record<string,string> = { Meta:'📘', Google:'🔍', Amazon:'🟡', 'NEO CONNECT':'⚡', Instagram:'📸' };
const statusStyles = {
  active:    { bg:'#EBF5EE', color:'#2D8653', border:'#BDE3CB' },
  paused:    { bg:'#FEF3C7', color:'#B45309', border:'#FCD34D' },
  draft:     { bg:'#F0EFED', color:'#888',    border:'#E0DDD8' },
  completed: { bg:'#F3EEF8', color:'#6B4FA0', border:'#D8C9EE' },
};

export const MarketingCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'campaigns'|'facebook'|'create'>('campaigns');
  const [platform, setPlatform] = useState('all');

  const filtered = campaigns.filter(c => platform === 'all' || c.platform === platform);
  const totalSpend    = campaigns.reduce((a,c) => a + c.spent, 0);
  const totalLeads    = campaigns.reduce((a,c) => a + c.leads, 0);
  const totalImpress  = campaigns.reduce((a,c) => a + c.impressions, 0);
  const totalClicks   = campaigns.reduce((a,c) => a + c.clicks, 0);

  const fbTotalImpressions = fbCampaigns.reduce((a,c) => a + c.impressions, 0);
  const fbTotalReach       = fbCampaigns.reduce((a,c) => a + c.reach, 0);
  const fbTotalClicks      = fbCampaigns.reduce((a,c) => a + c.clicks, 0);
  const fbTotalLeads       = fbCampaigns.reduce((a,c) => a + c.leads, 0);
  const fbTotalSpend       = fbCampaigns.reduce((a,c) => a + c.spend, 0);
  const fbAvgCPL           = Math.round(fbTotalSpend / Math.max(fbTotalLeads, 1));
  const fbAvgCTR           = ((fbTotalClicks / fbTotalImpressions) * 100).toFixed(2);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
      {/* Summary */}
      <div className="responsive-grid-4" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14 }}>
        {[
          { label:'Total Ad Spend',   value:`$${(totalSpend/1000).toFixed(1)}K`,    color:'#C0392B', icon:<DollarSign size={16}/> },
          { label:'Total Impressions',value:`${(totalImpress/1000).toFixed(0)}K`,   color:'#6B4FA0', icon:<Eye size={16}/> },
          { label:'Total Clicks',     value:`${(totalClicks/1000).toFixed(1)}K`,    color:'#2D8653', icon:<MousePointer size={16}/> },
          { label:'Leads Generated',  value:String(totalLeads),                     color:'#B45309', icon:<TrendingUp size={16}/> },
        ].map(item => (
          <Card key={item.label}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
              <div>
                <div style={{ fontSize:11, color:'#888', fontWeight:600, marginBottom:6, textTransform:'uppercase', letterSpacing:'0.04em' }}>{item.label}</div>
                <div style={{ fontSize:24, fontWeight:700, color:item.color }}>{item.value}</div>
              </div>
              <div style={{ color:item.color, opacity:0.5 }}>{item.icon}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Integration badges */}
      <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
        {[
          { name:'Meta Ads',     color:'#4267B2', icon:'📘' },
          { name:'NEO CONNECT',  color:'#C0392B', icon:'⚡' },
          { name:'Amazon Ads',   color:'#B45309', icon:'🟡' },
          { name:'Google Ads',   color:'#1D6FA4', icon:'🔍' },
          { name:'Instagram',    color:'#E1306C', icon:'📸' },
        ].map(int => (
          <div key={int.name} style={{ display:'flex', alignItems:'center', gap:7, background:'#fff', border:'1px solid #E8E6E2', borderRadius:8, padding:'7px 14px', boxShadow:'0 1px 3px rgba(0,0,0,0.05)', minHeight:44 }}>
            <span>{int.icon}</span>
            <span style={{ fontWeight:600, fontSize:12, color:'#1A1A1A' }}>{int.name}</span>
            <span style={{ fontSize:10, color:'#2D8653', background:'#EBF5EE', padding:'1px 6px', borderRadius:10, border:'1px solid #BDE3CB', fontWeight:600 }}>✓ Connected</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:0, borderBottom:'1px solid #E8E6E2', overflowX:'auto' }}>
        {(['campaigns','facebook','create'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            padding:'9px 18px', border:'none', cursor:'pointer', fontWeight:600, fontSize:13,
            background:'transparent', color: activeTab === tab ? '#C0392B' : '#888',
            borderBottom: activeTab === tab ? '2px solid #C0392B' : '2px solid transparent',
            marginBottom: -1, whiteSpace:'nowrap', minHeight:44,
          }}>
            {tab === 'campaigns' ? '📋 All Campaigns' : tab === 'facebook' ? '📘 Facebook Ads' : '✨ Create Campaign'}
          </button>
        ))}
      </div>

      {/* All Campaigns Tab */}
      {activeTab === 'campaigns' && (
        <>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {['all','Meta','Google','Amazon','NEO CONNECT','Instagram'].map(p => (
              <button key={p} onClick={() => setPlatform(p)} style={{
                padding:'5px 14px', borderRadius:7,
                border: `1px solid ${platform===p ? '#F5C6BE' : '#D6D3CD'}`,
                background: platform===p ? '#FDF1EF' : '#fff',
                color: platform===p ? '#C0392B' : '#555',
                fontSize:12, fontWeight:500, cursor:'pointer', minHeight:44,
              }}>
                {p==='all' ? 'All Platforms' : `${platformIcons[p]||''} ${p}`}
              </button>
            ))}
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:14 }}>
            {filtered.map(c => {
              const pct = Math.round((c.spent/c.budget)*100);
              const ctr = ((c.clicks/c.impressions)*100).toFixed(2);
              const ss = statusStyles[c.status];
              return (
                <Card key={c.id}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:14, fontWeight:600, color:'#1A1A1A', marginBottom:4, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{c.name}</div>
                      <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                        <span style={{ fontSize:11, background:`${c.color}14`, color:c.color, padding:'2px 8px', borderRadius:20, border:`1px solid ${c.color}30`, fontWeight:500 }}>
                          {platformIcons[c.platform]||''} {c.platform}
                        </span>
                        <span style={{ fontSize:11, background:ss.bg, color:ss.color, padding:'2px 8px', borderRadius:20, border:`1px solid ${ss.border}`, fontWeight:600, textTransform:'capitalize' }}>
                          ● {c.status}
                        </span>
                      </div>
                    </div>
                    <div style={{ display:'flex', gap:5 }}>
                      {c.status==='active' && <button onClick={() => demoToast('Campaign paused')} style={{ background:'#FEF3C7', border:'1px solid #FCD34D', color:'#B45309', borderRadius:6, padding:'4px 8px', cursor:'pointer', display:'flex', alignItems:'center', minHeight:36 }}><Pause size={12}/></button>}
                      {c.status==='paused' && <button onClick={() => demoToast('Campaign resumed')} style={{ background:'#EBF5EE', border:'1px solid #BDE3CB', color:'#2D8653', borderRadius:6, padding:'4px 8px', cursor:'pointer', display:'flex', alignItems:'center', minHeight:36 }}><Play size={12}/></button>}
                      <button onClick={() => demoToast('Campaign settings')} style={{ background:'#F7F6F4', border:'1px solid #E0DDD8', color:'#555', borderRadius:6, padding:'4px 8px', cursor:'pointer', display:'flex', alignItems:'center', minHeight:36 }}><Settings size={12}/></button>
                    </div>
                  </div>

                  <div style={{ marginBottom:12 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'#888', marginBottom:4 }}>
                      <span>Budget: ${c.budget.toLocaleString()}</span>
                      <span style={{ color: pct>90 ? '#C0392B' : '#888' }}>Spent: ${c.spent.toLocaleString()} ({pct}%)</span>
                    </div>
                    <div style={{ height:4, background:'#F0EFED', borderRadius:2 }}>
                      <div style={{ height:'100%', width:`${pct}%`, background: pct>90 ? '#C0392B' : pct>70 ? '#B45309' : '#2D8653', borderRadius:2 }} />
                    </div>
                  </div>

                  <div className="responsive-grid-4" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8 }}>
                    {[{ l:'Impressions', v:`${(c.impressions/1000).toFixed(0)}K` }, { l:'Clicks', v:`${(c.clicks/1000).toFixed(1)}K` }, { l:'CTR', v:`${ctr}%` }, { l:'Leads', v:String(c.leads) }].map(s => (
                      <div key={s.l} style={{ background:'#FAFAF9', border:'1px solid #F0EFED', borderRadius:7, padding:'6px 8px', textAlign:'center' }}>
                        <div style={{ fontSize:13, fontWeight:700, color:'#1A1A1A' }}>{s.v}</div>
                        <div style={{ fontSize:10, color:'#AAAAAA' }}>{s.l}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop:8, fontSize:11, color:'#888' }}>
                    Cost per Lead: <span style={{ color:'#C0392B', fontWeight:700 }}>${c.cpl}</span> · Started {c.startDate}
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Facebook Ads Tab */}
      {activeTab === 'facebook' && (
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {/* FB Header */}
          <div style={{ background:'linear-gradient(135deg, #1877F2, #4267B2)', borderRadius:10, padding:'18px 20px', display:'flex', alignItems:'center', gap:14, flexWrap:'wrap' }}>
            <div style={{ width:48, height:48, borderRadius:12, background:'rgba(255,255,255,0.15)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, fontSize:24 }}>
              📘
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:17, fontWeight:700, color:'#fff' }}>Facebook Ads — MEI Group</div>
              <div style={{ fontSize:12, color:'rgba(255,255,255,0.75)', marginTop:2 }}>
                Meta Business Suite · {fbCampaigns.filter(c=>c.status==='active').length} active campaigns · Connected to NEO CONNECT
              </div>
            </div>
            <div style={{ fontSize:11, background:'rgba(255,255,255,0.15)', color:'#fff', padding:'4px 12px', borderRadius:20, fontWeight:600 }}>
              ✓ Connected
            </div>
          </div>

          {/* Note */}
          <div style={{ background:'#FEF3C7', border:'1px solid #FCD34D', borderRadius:8, padding:'10px 14px', fontSize:12, color:'#B45309' }}>
            📊 <strong>Note:</strong> Metrics will update as campaigns run. Figures shown are current performance as of today.
          </div>

          {/* FB KPI Summary */}
          <div className="responsive-grid-4" style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
            {[
              { label:'Total Impressions', value:`${(fbTotalImpressions/1000).toFixed(0)}K`, color:'#4267B2', sub:'All active campaigns' },
              { label:'Total Reach',       value:`${(fbTotalReach/1000).toFixed(0)}K`,       color:'#1877F2', sub:'Unique people reached' },
              { label:'Total Clicks',      value:`${(fbTotalClicks/1000).toFixed(1)}K`,      color:'#2D8653', sub:'Link clicks' },
              { label:'Avg CTR',           value:`${fbAvgCTR}%`,                             color:'#6B4FA0', sub:'Click-through rate' },
              { label:'Cost per Lead',     value:`$${fbAvgCPL}`,                             color:'#C0392B', sub:'Avg across lead gen campaigns' },
              { label:'Leads Generated',   value:String(fbTotalLeads),                       color:'#B45309', sub:'From Facebook forms' },
            ].map(item => (
              <Card key={item.label}>
                <div style={{ fontSize:10, color:'#888', fontWeight:600, marginBottom:4, textTransform:'uppercase', letterSpacing:'0.04em' }}>{item.label}</div>
                <div style={{ fontSize:22, fontWeight:700, color:item.color }}>{item.value}</div>
                <div style={{ fontSize:11, color:'#AAAAAA', marginTop:3 }}>{item.sub}</div>
              </Card>
            ))}
          </div>

          {/* Ad Preview */}
          <Card>
            <div style={{ fontSize:14, fontWeight:700, color:'#1A1A1A', marginBottom:12 }}>Ad Preview — Active Creative</div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:14 }}>
              {[
                { vehicle:'2025 Toyota RAV4 XLE', price:'$37,400', tag:'Heated Seats · Sunroof · Apple CarPlay', cta:'Get Your Price', color:'#4267B2', status:'active' },
                { vehicle:'2025 Ford F-150 XLT', price:'$42,100', tag:'Tow Package · 360 Camera · Remote Start', cta:'Book Test Drive', color:'#C0392B', status:'active' },
                { vehicle:'2024 BMW X5 xDrive40i', price:'$67,500', tag:'Luxury · Premium Audio · Heads-Up Display', cta:'Learn More', color:'#1A1A1A', status:'review' },
              ].map(ad => (
                <div key={ad.vehicle} style={{ border:'1px solid #E8E6E2', borderRadius:10, overflow:'hidden' }}>
                  {/* Mock vehicle image */}
                  <div style={{
                    height:140, background:`linear-gradient(135deg, ${ad.color}18, ${ad.color}08)`,
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:40, borderBottom:'1px solid #E8E6E2',
                  }}>🚗</div>
                  <div style={{ padding:'12px 14px' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:6 }}>
                      <div style={{ fontSize:13, fontWeight:700, color:'#1A1A1A' }}>{ad.vehicle}</div>
                      <span style={{
                        fontSize:10, fontWeight:600, padding:'2px 8px', borderRadius:20,
                        background: ad.status==='active' ? '#EBF5EE' : '#FEF3C7',
                        color: ad.status==='active' ? '#2D8653' : '#B45309',
                        border: `1px solid ${ad.status==='active' ? '#BDE3CB' : '#FCD34D'}`,
                        flexShrink:0, marginLeft:6,
                      }}>{ad.status==='active' ? '● Active' : '⏳ Review'}</span>
                    </div>
                    <div style={{ fontSize:16, fontWeight:700, color:ad.color, marginBottom:4 }}>{ad.price}</div>
                    <div style={{ fontSize:11, color:'#888', marginBottom:10 }}>{ad.tag}</div>
                    <div style={{ background:ad.color, color:'#fff', padding:'7px 14px', borderRadius:7, fontSize:12, fontWeight:600, textAlign:'center', cursor:'pointer' }}>
                      {ad.cta} →
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Campaign Performance Table */}
          <Card>
            <div style={{ fontSize:14, fontWeight:700, color:'#1A1A1A', marginBottom:12 }}>Campaign Performance</div>
            <div style={{ overflowX:'auto', WebkitOverflowScrolling:'touch' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12, minWidth:600 }}>
                <thead>
                  <tr style={{ borderBottom:'1px solid #E8E6E2' }}>
                    {['Campaign','Objective','Status','Impressions','Reach','Clicks','CTR','Leads','CPL','Spend'].map(h => (
                      <th key={h} style={{ padding:'8px 10px', textAlign:'left', fontSize:10, fontWeight:600, color:'#888', textTransform:'uppercase', letterSpacing:'0.04em', whiteSpace:'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {fbCampaigns.map(c => {
                    const ss = statusStyles[c.status as keyof typeof statusStyles] ?? statusStyles.active;
                    return (
                      <tr key={c.id} style={{ borderBottom:'1px solid #F5F4F2' }}
                        onMouseEnter={e => (e.currentTarget as HTMLTableRowElement).style.background = '#FAFAF9'}
                        onMouseLeave={e => (e.currentTarget as HTMLTableRowElement).style.background = 'transparent'}
                      >
                        <td style={{ padding:'10px 10px', fontWeight:600, color:'#1A1A1A', maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{c.name}</td>
                        <td style={{ padding:'10px 10px', color:'#555', whiteSpace:'nowrap' }}>{c.objective}</td>
                        <td style={{ padding:'10px 10px' }}>
                          <span style={{ fontSize:10, background:ss.bg, color:ss.color, padding:'2px 8px', borderRadius:20, border:`1px solid ${ss.border}`, fontWeight:600, textTransform:'capitalize', whiteSpace:'nowrap' }}>
                            ● {c.status}
                          </span>
                        </td>
                        <td style={{ padding:'10px 10px', color:'#555' }}>{(c.impressions/1000).toFixed(0)}K</td>
                        <td style={{ padding:'10px 10px', color:'#555' }}>{(c.reach/1000).toFixed(0)}K</td>
                        <td style={{ padding:'10px 10px', color:'#555' }}>{(c.clicks/1000).toFixed(1)}K</td>
                        <td style={{ padding:'10px 10px', color:'#555' }}>{c.ctr.toFixed(2)}%</td>
                        <td style={{ padding:'10px 10px', fontWeight:600, color:'#2D8653' }}>{c.leads}</td>
                        <td style={{ padding:'10px 10px', fontWeight:600, color: c.cpl > 130 ? '#C0392B' : '#1A1A1A' }}>
                          {c.cpl > 0 ? `$${c.cpl}` : '—'}
                        </td>
                        <td style={{ padding:'10px 10px', fontWeight:600, color:'#1A1A1A' }}>${c.spend.toLocaleString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Create Campaign Tab */}
      {activeTab === 'create' && (
        <Card style={{ maxWidth:540 }}>
          <h3 style={{ fontSize:17, fontWeight:700, color:'#1A1A1A', marginBottom:18 }}>Launch New Campaign</h3>
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {[{ label:'Campaign Name', type:'text', placeholder:'e.g. Summer SUV Clearance' }, { label:'Daily Budget ($)', type:'number', placeholder:'500' }, { label:'Target Region', type:'text', placeholder:'e.g. Northeast US' }, { label:'Vehicle Focus', type:'text', placeholder:'e.g. Toyota RAV4, Honda CR-V' }].map(f => (
              <div key={f.label}>
                <label style={{ fontSize:12, fontWeight:600, color:'#555', display:'block', marginBottom:5 }}>{f.label}</label>
                <input type={f.type} placeholder={f.placeholder} style={{ width:'100%', background:'#fff', border:'1px solid #D6D3CD', borderRadius:7, padding:'10px 12px', color:'#1A1A1A', fontSize:13, minHeight:44 }} />
              </div>
            ))}
            <div>
              <label style={{ fontSize:12, fontWeight:600, color:'#555', display:'block', marginBottom:8 }}>Platforms</label>
              <div style={{ display:'flex', gap:14, flexWrap:'wrap' }}>
                {['Meta','Google','Amazon','NEO CONNECT','Instagram'].map(p => (
                  <label key={p} style={{ display:'flex', alignItems:'center', gap:5, cursor:'pointer', fontSize:13, color:'#555', minHeight:44 }}>
                    <input type="checkbox" style={{ accentColor:'#C0392B' }}/> {platformIcons[p]||''} {p}
                  </label>
                ))}
              </div>
            </div>
            <button onClick={() => demoToast('Launch campaign')} style={{ background:'#C0392B', color:'#fff', fontWeight:600, fontSize:13, padding:'11px 22px', borderRadius:8, border:'none', cursor:'pointer', display:'flex', alignItems:'center', gap:7, width:'fit-content', minHeight:44 }}>
              <Plus size={16}/> Launch Campaign
            </button>
          </div>
        </Card>
      )}
    </div>
  );
};
