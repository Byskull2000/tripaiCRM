import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { Award, TrendingUp, Target, Users, Trophy } from 'lucide-react';
import { salespeople } from '../data/mockData';
import { Card } from '../components/ui/Card';
import { ChartTooltip } from '../components/ui/ChartTooltip';

type Metric = 'salesMTD' | 'salesYTD' | 'conversionRate' | 'avgDealValue';
const metricLabels: Record<Metric, string> = { salesMTD:'Sales MTD', salesYTD:'Sales YTD', conversionRate:'Conv. Rate (%)', avgDealValue:'Avg Deal ($)' };
const formatMetric = (metric: Metric, v: number) => metric === 'avgDealValue' ? `$${(v/1000).toFixed(0)}K` : metric === 'conversionRate' ? `$${v.toFixed(1)}%` : String(v);

const regionColors: Record<string,string> = { Northeast:'#1D6FA4', Southeast:'#2D8653', Midwest:'#B45309', Southwest:'#C0392B', 'West Coast':'#6B4FA0' };
const barColors = ['#B45309','#888','#CD7F32','#C0392B','#1D6FA4','#2D8653','#6B4FA0','#E8503A','#B45309','#1D6FA4'];

export const TeamPerformance: React.FC = () => {
  const [metric, setMetric] = useState<Metric>('salesMTD');
  const [region, setRegion] = useState('all');

  const filtered = region==='all' ? salespeople : salespeople.filter(sp => sp.region===region);
  const top10 = [...filtered].sort((a,b) => b[metric]-a[metric]).slice(0,10);
  const regions = Array.from(new Set(salespeople.map(sp => sp.region)));

  const regionData = regions.map(r => {
    const rSps = salespeople.filter(sp => sp.region===r);
    return { region: r.split(' ')[0], avgSales: Math.round(rSps.reduce((s,sp)=>s+sp.salesMTD,0)/rSps.length), color: regionColors[r] };
  });

  // Copy before sorting: sorting the shared array in place would reorder every other screen.
  const topSp = [...salespeople].sort((a,b)=>a.rank-b.rank)[0];
  const radarData = [
    { metric:'Sales MTD', value:Math.round((topSp.salesMTD/17)*100) },
    { metric:'YTD',       value:Math.round((topSp.salesYTD/200)*100) },
    { metric:'Conv.',     value:Math.round(topSp.conversionRate) },
    { metric:'Deal Val.', value:Math.round((topSp.avgDealValue/55000)*100) },
    { metric:'Leads',     value:Math.round((topSp.leadsAssigned/13)*100) },
  ];

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
      {/* Summary */}
      <div className="responsive-grid-4" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14 }}>
        {[
          { label:'Team Size',      value:salespeople.length,                                                                   color:'#1D6FA4', icon:<Users size={16}/> },
          { label:'Avg Sales MTD',  value:Math.round(salespeople.reduce((s,sp)=>s+sp.salesMTD,0)/salespeople.length), color:'#2D8653', icon:<TrendingUp size={16}/> },
          { label:'Best Conv. Rate',value:`${Math.max(...salespeople.map(sp=>sp.conversionRate)).toFixed(1)}%`, color:'#B45309', icon:<Target size={16}/> },
          { label:'Top Deal Value', value:`$${(Math.max(...salespeople.map(sp=>sp.avgDealValue))/1000).toFixed(0)}K`, color:'#6B4FA0', icon:<Award size={16}/> },
        ].map(item => (
          <Card key={item.label}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
              <div>
                <div style={{ fontSize:11, color:'#888', fontWeight:600, marginBottom:6, textTransform:'uppercase', letterSpacing:'0.04em' }}>{item.label}</div>
                <div style={{ fontSize:26, fontWeight:700, color:item.color }}>{item.value}</div>
              </div>
              <div style={{ color:item.color, opacity:0.5 }}>{item.icon}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display:'flex', gap:10, flexWrap:'wrap', alignItems:'center' }}>
        <span style={{ fontSize:12, color:'#888', fontWeight:600 }}>Metric:</span>
        {Object.entries(metricLabels).map(([k,v]) => (
          <button key={k} onClick={() => setMetric(k as Metric)} style={{ padding:'5px 14px', borderRadius:7, border:`1px solid ${metric===k ? '#F5C6BE' : '#D6D3CD'}`, background: metric===k ? '#FDF1EF' : '#fff', color: metric===k ? '#C0392B' : '#555', fontSize:12, fontWeight:500, cursor:'pointer' }}>{v}</button>
        ))}
        <span style={{ fontSize:12, color:'#888', fontWeight:600, marginLeft:8 }}>Region:</span>
        {['all',...regions].map(r => (
          <button key={r} onClick={() => setRegion(r)} style={{ padding:'5px 14px', borderRadius:7, border:`1px solid ${region===r ? '#F5C6BE' : '#D6D3CD'}`, background: region===r ? '#FDF1EF' : '#fff', color: region===r ? '#C0392B' : '#555', fontSize:12, fontWeight:500, cursor:'pointer' }}>{r==='all' ? 'All' : r}</button>
        ))}
      </div>

      {/* Charts */}
      <div className="responsive-charts" style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:16 }}>
        <Card>
          <div style={{ marginBottom:14 }}>
            <div style={{ fontSize:15, fontWeight:600, color:'#1A1A1A' }}>Top 10 — {metricLabels[metric]}</div>
            <div style={{ fontSize:12, color:'#888' }}>{filtered.length} salespeople {region!=='all' ? `in ${region}` : ''}</div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={top10} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#F0EFED" horizontal={false}/>
              <XAxis type="number" tick={{ fill:'#AAAAAA', fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v => metric==='avgDealValue' ? `$${(v/1000).toFixed(0)}K` : String(v)}/>
              <YAxis type="category" dataKey="name" tick={{ fill:'#555', fontSize:11 }} axisLine={false} tickLine={false} width={120}/>
              <Tooltip content={<ChartTooltip format={v => formatMetric(metric, v)} />}/>
              <Bar dataKey={metric} radius={[0,5,5,0]}>
                {top10.map((_,i) => <Cell key={i} fill={barColors[i]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <div style={{ marginBottom:14 }}>
            <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:2 }}><Trophy size={15} style={{ color:'#B45309' }}/><div style={{ fontSize:14, fontWeight:600, color:'#1A1A1A' }}>{topSp.name}</div></div>
            <div style={{ fontSize:11, color:'#888' }}>Top performer this month</div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#F0EFED"/>
              <PolarAngleAxis dataKey="metric" tick={{ fill:'#888', fontSize:10 }}/>
              <PolarRadiusAxis tick={{ fill:'#BBBBBB', fontSize:9 }} domain={[0,100]}/>
              <Radar dataKey="value" stroke="#C0392B" fill="#C0392B" fillOpacity={0.12}/>
            </RadarChart>
          </ResponsiveContainer>
          <div className="responsive-charts" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginTop:8 }}>
            <div style={{ background:'#FAFAF9', border:'1px solid #F0EFED', borderRadius:7, padding:'8px' }}><div style={{ fontSize:10, color:'#888' }}>Sales MTD</div><div style={{ fontSize:18, fontWeight:700, color:'#B45309' }}>{topSp.salesMTD}</div></div>
            <div style={{ background:'#FAFAF9', border:'1px solid #F0EFED', borderRadius:7, padding:'8px' }}><div style={{ fontSize:10, color:'#888' }}>Conv. Rate</div><div style={{ fontSize:18, fontWeight:700, color:'#2D8653' }}>{topSp.conversionRate}%</div></div>
          </div>
        </Card>
      </div>

      {/* Region chart */}
      <Card>
        <div style={{ marginBottom:14 }}><div style={{ fontSize:15, fontWeight:600, color:'#1A1A1A' }}>Performance by Region</div></div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={regionData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0EFED"/>
            <XAxis dataKey="region" tick={{ fill:'#888', fontSize:12 }} axisLine={false} tickLine={false}/>
            <YAxis tick={{ fill:'#AAAAAA', fontSize:11 }} axisLine={false} tickLine={false}/>
            <Tooltip contentStyle={{ background:'#fff', border:'1px solid #E8E6E2', borderRadius:7, fontSize:12 }}/>
            <Bar dataKey="avgSales" name="Avg Sales MTD" radius={[5,5,0,0]}>
              {regionData.map((r,i) => <Cell key={i} fill={r.color}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Leaderboard table */}
      <Card noPad>
        <div style={{ padding:'14px 16px', borderBottom:'1px solid #E8E6E2', display:'flex', justifyContent:'space-between' }}>
          <div style={{ fontSize:15, fontWeight:600, color:'#1A1A1A' }}>Full Leaderboard</div>
          <span style={{ fontSize:12, color:'#888' }}>Sorted by {metricLabels[metric]}</span>
        </div>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
            <thead>
              <tr style={{ borderBottom:'1px solid #E8E6E2', background:'#FAFAF9' }}>
                {['Rank','Name','Region','Status','Sales MTD','Sales YTD','Conv. Rate','Avg Deal','Leads'].map(h => (
                  <th key={h} style={{ padding:'9px 14px', textAlign:'left', fontSize:11, fontWeight:600, color:'#888', textTransform:'uppercase', letterSpacing:'0.04em', whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...filtered].sort((a,b)=>b[metric]-a[metric]).slice(0,20).map((sp,i) => {
                const sc = { active:'#2D8653','with-customer':'#B45309', break:'#888', offline:'#C0392B' }[sp.status] || '#888';
                return (
                  <tr key={sp.id} style={{ borderBottom:'1px solid #F5F4F2' }}
                    onMouseEnter={e => (e.currentTarget as HTMLTableRowElement).style.background='#FAFAF9'}
                    onMouseLeave={e => (e.currentTarget as HTMLTableRowElement).style.background='transparent'}
                  >
                    <td style={{ padding:'10px 14px' }}>
                      <div style={{ width:22, height:22, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color: i<3 ? '#fff' : '#888', background: i===0 ? '#B45309' : i===1 ? '#888' : i===2 ? '#CD7F32' : '#F0EFED' }}>{i+1}</div>
                    </td>
                    <td style={{ padding:'10px 14px', fontWeight:600, color:'#1A1A1A' }}>{sp.name}</td>
                    <td style={{ padding:'10px 14px' }}><span style={{ fontSize:11, background:`${regionColors[sp.region]}14`, color:regionColors[sp.region], padding:'2px 8px', borderRadius:20 }}>{sp.region}</span></td>
                    <td style={{ padding:'10px 14px' }}><span style={{ fontSize:11, color:sc, fontWeight:600 }}>● {sp.status.replace('-',' ')}</span></td>
                    <td style={{ padding:'10px 14px', fontWeight:700, color:'#C0392B' }}>{sp.salesMTD}</td>
                    <td style={{ padding:'10px 14px', color:'#555' }}>{sp.salesYTD}</td>
                    <td style={{ padding:'10px 14px', color:'#2D8653', fontWeight:600 }}>{sp.conversionRate}%</td>
                    <td style={{ padding:'10px 14px', color:'#555' }}>${(sp.avgDealValue/1000).toFixed(0)}K</td>
                    <td style={{ padding:'10px 14px', color:'#555' }}>{sp.leadsAssigned}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
