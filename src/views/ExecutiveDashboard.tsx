import React from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { DollarSign, Car, Users, Target, TrendingUp, Calendar, Award, Shield } from 'lucide-react';
import { KpiCard } from '../components/ui/KpiCard';
import { Card } from '../components/ui/Card';
import { ChartTooltip } from '../components/ui/ChartTooltip';
import type { View } from '../components/navigation';
import { kpiData, monthlySalesData, leadSourceData, inventoryByCategory, salespeople, leads, vehicles } from '../data/mockData';

const fmt = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M`
  : n >= 1_000 ? `$${(n / 1_000).toFixed(0)}K`
  : `$${n}`;

const chartFormat = (v: number, name: string) => `${name}: ${name === 'revenue' ? fmt(v) : v}`;

// Stock split for the summary row, from the same vehicle data the Inventory screen shows.
const inStock = vehicles.filter(v => v.status === 'available');
const countWhere = (cats: string[]) => inStock.filter(v => cats.includes(v.category)).length;
const stockSub = `${countWhere(['Sedan', 'Sports', 'Luxury', 'EV'])} cars · ${countWhere(['SUV', 'Luxury SUV'])} SUVs · ${countWhere(['Truck'])} trucks`;

const topSalespeople = [...salespeople].sort((a, b) => a.rank - b.rank).slice(0, 5);
const bestUnits = Math.max(1, ...topSalespeople.map(s => s.salesMTD));
const recentLeads = [...leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);

const leadStatusColor: Record<string, string> = { new: '#1D6FA4', contacted: '#B45309', qualified: '#2D8653', proposal: '#6B4FA0', won: '#2D8653', lost: '#C0392B' };

// The ad pipeline row mirrors the real TripAI ad agent; the ad counts are illustrative.
const summaryRow = [
  { label: 'Your ads',        value: '40', sub: 'All of them',       color: '#1A1A1A' },
  { label: 'Waiting for you', value: '14', sub: 'Check and approve', color: '#C0392B' },
  { label: 'Approved',        value: '4',  sub: 'Ready to post',     color: '#1A1A1A' },
  { label: 'In the queue',    value: '12', sub: 'Not posted yet',    color: '#1A1A1A' },
  { label: 'Posted',          value: '10', sub: 'On Facebook Pages', color: '#1A1A1A' },
  { label: 'Cars in stock',   value: String(inStock.length), sub: stockSub, color: '#1A1A1A' },
];

interface ExecutiveDashboardProps { onNavigate?: (view: View) => void }

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({ onNavigate }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

    {/* Manager View Banner */}
    <div style={{
      background: 'linear-gradient(90deg, #C0392B, #E8503A)',
      borderRadius: 10,
      padding: '14px 20px',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      flexWrap: 'wrap',
    }}>
      <div style={{
        width: 38, height: 38, borderRadius: '50%',
        background: 'rgba(255,255,255,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Shield size={18} color="#fff" />
      </div>
      <div style={{ flex: 1, minWidth: 200 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>
          Manager View — Jose Gonzalez | MEI Group
        </div>
        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>
          Day-to-Day Manager · Reports to President · Viewing all {salespeople.length} salespeople across all regions
        </div>
      </div>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {[
          { label: 'Team Size', value: salespeople.length },
          { label: 'Active Leads', value: kpiData.leadsThisMonth },
          { label: 'Appts Today', value: kpiData.appointmentsToday },
        ].map(s => (
          <div key={s.label} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>{s.value}</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.75)' }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>

    {/* Summary row */}
    <Card noPad>
      <div className="responsive-grid-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', borderBottom: '1px solid #E8E6E2' }}>
        {summaryRow.map((s, i) => (
          <div key={s.label} style={{ padding: '14px 16px', borderRight: i < 5 ? '1px solid #E8E6E2' : 'none' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: s.color, lineHeight: 1.1 }}>{s.value}</div>
            <div style={{ fontSize: 11, fontWeight: 500, color: '#1A1A1A', marginTop: 3 }}>{s.label}</div>
            <div style={{ fontSize: 10, color: '#AAAAAA', marginTop: 2 }}>{s.sub}</div>
          </div>
        ))}
      </div>
    </Card>

    {/* KPI Grid. Change figures are illustrative (the demo has no prior-month history). */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 160px), 1fr))', gap: 14 }}>
      <KpiCard label="Revenue MTD"        value={fmt(kpiData.totalRevenueMTD)} change={`${kpiData.revenueGrowth}%`} changePositive icon={<DollarSign size={16} />} accentColor="#C0392B" subtext={`YTD: ${fmt(kpiData.totalRevenueYTD)}`} />
      <KpiCard label="Vehicles Sold MTD"  value={kpiData.vehiclesSoldMTD} change="12.5%" changePositive icon={<Car size={16} />} accentColor="#2D8653" subtext={`YTD: ${kpiData.vehiclesSoldYTD.toLocaleString()} units`} />
      <KpiCard label="Avg Deal Value"     value={`$${kpiData.avgDealValue.toLocaleString()}`} change="4.3%" changePositive icon={<TrendingUp size={16} />} accentColor="#B45309" />
      <KpiCard label="Active Salespeople" value={kpiData.activeSalespeople} icon={<Users size={16} />} accentColor="#1D6FA4" subtext={`${kpiData.activeNow} currently active`} />
      <KpiCard label="Active Leads"       value={kpiData.leadsThisMonth} change="22%" changePositive icon={<Target size={16} />} accentColor="#E8503A" subtext={`${kpiData.newLeadsToday} new today`} />
      <KpiCard label="Conversion Rate"    value={`${kpiData.conversionRate}%`} change="2.1%" changePositive icon={<Award size={16} />} accentColor="#6B4FA0" />
      <KpiCard label="Inventory"          value={kpiData.inventoryCount} icon={<Car size={16} />} accentColor="#1D6FA4" subtext={`${kpiData.availableCount} available`} />
      <KpiCard label="Appointments Today" value={kpiData.appointmentsToday} icon={<Calendar size={16} />} accentColor="#B45309" subtext={`${kpiData.testDrivesToday} test drives`} />
    </div>

    {/* Charts */}
    <div className="responsive-charts" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#1A1A1A' }}>Monthly Revenue</div>
            <div style={{ fontSize: 12, color: '#AAAAAA' }}>Last 12 months</div>
          </div>
          <span style={{ fontSize: 11, background: '#FDF1EF', color: '#C0392B', padding: '3px 10px', borderRadius: 20, border: '1px solid #F5C6BE', fontWeight: 600 }}>12-month trend</span>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={monthlySalesData}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#C0392B" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#C0392B" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0EFED" />
            <XAxis dataKey="month" tick={{ fill: '#AAAAAA', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#AAAAAA', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000000).toFixed(1)}M`} />
            <Tooltip content={<ChartTooltip format={chartFormat} />} />
            <Area type="monotone" dataKey="revenue" stroke="#C0392B" strokeWidth={2} fill="url(#revGrad)" name="revenue" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <Card>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#1A1A1A' }}>Lead Sources</div>
          <div style={{ fontSize: 12, color: '#AAAAAA' }}>Share of all {leads.length} leads</div>
        </div>
        <ResponsiveContainer width="100%" height={150}>
          <PieChart>
            <Pie data={leadSourceData} cx="50%" cy="50%" innerRadius={40} outerRadius={68} paddingAngle={2} dataKey="value">
              {leadSourceData.map(s => <Cell key={s.name} fill={s.color} />)}
            </Pie>
            <Tooltip formatter={v => [`${v}%`]} contentStyle={{ background: '#fff', border: '1px solid #E8E6E2', borderRadius: 7, fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 4 }}>
          {leadSourceData.map(s => (
            <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.color, flexShrink: 0 }} />
              <span style={{ flex: 1, color: '#555' }}>{s.name}</span>
              <span style={{ fontWeight: 600, color: '#1A1A1A' }}>{s.value}%</span>
            </div>
          ))}
        </div>
      </Card>
    </div>

    {/* Bottom row */}
    <div className="responsive-charts" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <Card>
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#1A1A1A' }}>Inventory by Category</div>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={inventoryByCategory} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#F0EFED" horizontal={false} />
            <XAxis type="number" tick={{ fill: '#AAAAAA', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="category" tick={{ fill: '#555', fontSize: 12 }} axisLine={false} tickLine={false} width={70} />
            <Tooltip contentStyle={{ background: '#fff', border: '1px solid #E8E6E2', borderRadius: 7, fontSize: 12 }} />
            <Bar dataKey="count" radius={[0, 5, 5, 0]}>
              {inventoryByCategory.map(c => <Cell key={c.category} fill={c.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#1A1A1A' }}>Top Performers</div>
          <Award size={16} style={{ color: '#B45309' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {topSalespeople.map((sp, i) => (
            <div key={sp.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 22, height: 22, borderRadius: '50%', flexShrink: 0, fontSize: 11, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: i < 3 ? '#fff' : '#888',
                background: i === 0 ? '#B45309' : i === 1 ? '#888888' : i === 2 ? '#CD7F32' : '#E8E6E2',
              }}>{i + 1}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1A1A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sp.name}</div>
                <div style={{ fontSize: 11, color: '#AAAAAA' }}>{sp.region}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#C0392B' }}>{sp.salesMTD}</div>
                <div style={{ fontSize: 10, color: '#AAAAAA' }}>units</div>
              </div>
              <div style={{ width: 48 }}>
                <div style={{ height: 3, background: '#F0EFED', borderRadius: 2 }}>
                  <div style={{ height: '100%', width: `${(sp.salesMTD / bestUnits) * 100}%`, background: '#C0392B', borderRadius: 2 }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>

    {/* Recent Leads */}
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#1A1A1A' }}>Recent Leads</div>
        {onNavigate && (
          <button onClick={() => onNavigate('leads')} style={{ fontSize: 12, color: '#C0392B', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, minHeight: 40, padding: '0 4px' }}>
            View all →
          </button>
        )}
      </div>
      <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 600 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #E8E6E2' }}>
              {['Customer', 'Vehicle Interest', 'Source', 'Assigned To', 'Score', 'Status', 'Last Contact'].map(h => (
                <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#888', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recentLeads.map(lead => (
              <tr key={lead.id} style={{ borderBottom: '1px solid #F5F4F2' }}>
                <td style={{ padding: '10px 12px', fontWeight: 600, color: '#1A1A1A' }}>{lead.customerName}</td>
                <td style={{ padding: '10px 12px', color: '#555' }}>{lead.vehicleInterest}</td>
                <td style={{ padding: '10px 12px' }}>
                  <span style={{ display: 'inline-block', whiteSpace: 'nowrap', fontSize: 11, background: '#FDF1EF', color: '#C0392B', padding: '2px 8px', borderRadius: 20, border: '1px solid #F5C6BE', fontWeight: 500 }}>{lead.source}</span>
                </td>
                <td style={{ padding: '10px 12px', color: '#555', fontSize: 12 }}>{lead.assignedTo}</td>
                <td style={{ padding: '10px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 36, height: 3, background: '#F0EFED', borderRadius: 2 }}>
                      <div style={{ height: '100%', width: `${lead.score}%`, background: lead.score >= 80 ? '#2D8653' : lead.score >= 60 ? '#B45309' : '#C0392B', borderRadius: 2 }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#1A1A1A' }}>{lead.score}</span>
                  </div>
                </td>
                <td style={{ padding: '10px 12px' }}>
                  <span style={{ fontSize: 11, background: `${leadStatusColor[lead.status]}14`, color: leadStatusColor[lead.status], padding: '2px 8px', borderRadius: 20, border: `1px solid ${leadStatusColor[lead.status]}33`, textTransform: 'capitalize', fontWeight: 600 }}>
                    {lead.status}
                  </span>
                </td>
                <td style={{ padding: '10px 12px', color: '#888', fontSize: 12 }}>{lead.lastContact}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  </div>
);
