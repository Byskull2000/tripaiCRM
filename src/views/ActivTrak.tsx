import React, { useState } from 'react';
import { Monitor, Clock, TrendingUp, AlertTriangle, CheckCircle, Eye, WifiOff, ChevronDown, ChevronUp, Search, RefreshCw } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { salespeople } from '../data/mockData';
import { ActivTrakDaily } from './ActivTrakDaily';
import { personWeek } from '../data/activtrakData';

// ── Mock ActivTrak activity data ──────────────────────────────────────────────

type ActivityLevel = 'productive' | 'unproductive' | 'neutral' | 'offline';

interface AppUsage {
  app: string;
  category: 'CRM' | 'Communication' | 'Productive' | 'Unproductive' | 'Other';
  minutes: number;
  color: string;
}

interface SalespersonActivity {
  id: string;
  name: string;
  status: ActivityLevel;
  productiveTime: number;   // minutes today
  unproductiveTime: number;
  neutralTime: number;
  idleTime: number;
  lastActivity: string;
  currentApp: string;
  productivityScore: number; // 0–100
  topApps: AppUsage[];
  alerts: string[];
  loginTime: string;
  totalHours: number;
}

const appPool: AppUsage[] = [
  { app: 'NEO CONNECT CRM', category: 'CRM',           minutes: 0, color: '#C0392B' },
  { app: 'TripAI Dashboard', category: 'CRM',           minutes: 0, color: '#E8503A' },
  { app: 'CDK Global',       category: 'CRM',           minutes: 0, color: '#6B4FA0' },
  { app: 'Gmail / Email',    category: 'Communication', minutes: 0, color: '#1D6FA4' },
  { app: 'Phone Dialer',     category: 'Communication', minutes: 0, color: '#2D8653' },
  { app: 'Microsoft Teams',  category: 'Communication', minutes: 0, color: '#4267B2' },
  { app: 'Google Chrome',    category: 'Productive',    minutes: 0, color: '#B45309' },
  { app: 'DocuSign',         category: 'Productive',    minutes: 0, color: '#2D8653' },
  { app: 'YouTube',          category: 'Unproductive',  minutes: 0, color: '#EF4444' },
  { app: 'ESPN',             category: 'Unproductive',  minutes: 0, color: '#EF4444' },
  { app: 'Facebook (personal)', category: 'Unproductive', minutes: 0, color: '#EF4444' },
];

const currentApps = [
  'NEO CONNECT CRM', 'TripAI Dashboard', 'CDK Global', 'Gmail / Email',
  'Phone Dialer', 'Google Chrome', 'Microsoft Teams', 'DocuSign',
];

const alertPool = [
  'Visited non-work site for 15+ min',
  'Idle for 45 minutes',
  'No CRM activity today',
  'Logged in late (after 9:30 AM)',
  'High unproductive time ratio',
];

function seedRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function buildActivity(sp: typeof salespeople[0], i: number): SalespersonActivity {
  const r = (offset: number) => seedRandom(i * 7 + offset);
  const totalMins = Math.floor(r(1) * 120) + 300; // 5–7 hrs
  const productivePct = r(2) * 0.4 + 0.45; // 45–85%
  const unproductivePct = r(3) * 0.15;
  const productive = Math.floor(totalMins * productivePct);
  const unproductive = Math.floor(totalMins * unproductivePct);
  const neutral = Math.floor(totalMins * 0.15);
  const idle = totalMins - productive - unproductive - neutral;
  const score = Math.min(99, Math.round(productivePct * 100));

  const statusMap: ActivityLevel[] = ['productive', 'productive', 'productive', 'neutral', 'unproductive', 'offline'];
  const status = sp.status === 'offline' ? 'offline' : statusMap[i % statusMap.length];

  // Build top apps
  const apps = appPool.map((a, j) => ({
    ...a,
    minutes: Math.floor(r(j + 10) * 90) + (a.category === 'CRM' ? 30 : 5),
  })).sort((a, b) => b.minutes - a.minutes).slice(0, 5);

  const hasAlert = r(5) > 0.65;
  const alerts = hasAlert ? [alertPool[Math.floor(r(6) * alertPool.length)]] : [];

  const loginHour = 7 + Math.floor(r(7) * 3);
  const loginMin = Math.floor(r(8) * 60);

  return {
    id: sp.id,
    name: sp.name,
    status,
    productiveTime: productive,
    unproductiveTime: unproductive,
    neutralTime: neutral,
    idleTime: Math.max(0, idle),
    lastActivity: `${Math.floor(r(9) * 20) + 1} min ago`,
    currentApp: status === 'offline' ? '—' : currentApps[i % currentApps.length],
    productivityScore: score,
    topApps: apps,
    alerts,
    loginTime: `${String(loginHour).padStart(2, '0')}:${String(loginMin).padStart(2, '0')} AM`,
    totalHours: +(totalMins / 60).toFixed(1),
  };
}

const activityData: SalespersonActivity[] = salespeople.map((sp, i) => buildActivity(sp, i));

// ── Helpers ───────────────────────────────────────────────────────────────────

const statusConfig: Record<ActivityLevel, { label: string; color: string; bg: string; border: string; dot: string }> = {
  productive:    { label: 'Productive',    color: '#2D8653', bg: '#EBF5EE', border: '#BDE3CB', dot: '#2D8653' },
  neutral:       { label: 'Neutral',       color: '#B45309', bg: '#FEF3C7', border: '#FCD34D', dot: '#B45309' },
  unproductive:  { label: 'Unproductive',  color: '#C0392B', bg: '#FDF1EF', border: '#F5C6BE', dot: '#C0392B' },
  offline:       { label: 'Offline',       color: '#888888', bg: '#F0EFED', border: '#E0DDD8', dot: '#BBBBBB' },
};

const categoryColors: Record<string, string> = {
  CRM: '#C0392B', Communication: '#1D6FA4', Productive: '#2D8653',
  Unproductive: '#EF4444', Other: '#888',
};

function fmtMins(m: number): string {
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

// ── Component ─────────────────────────────────────────────────────────────────

export const ActivTrak: React.FC = () => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | ActivityLevel>('all');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const filtered = activityData.filter(a => {
    const matchSearch = a.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || a.status === filter;
    return matchSearch && matchFilter;
  });

  const totals = {
    productive:   activityData.filter(a => a.status === 'productive').length,
    unproductive: activityData.filter(a => a.status === 'unproductive').length,
    neutral:      activityData.filter(a => a.status === 'neutral').length,
    offline:      activityData.filter(a => a.status === 'offline').length,
    alerts:       activityData.filter(a => a.alerts.length > 0).length,
  };

  const avgScore = Math.round(activityData.reduce((s, a) => s + a.productivityScore, 0) / activityData.length);

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── Header Banner ── */}
      <div style={{
        background: 'linear-gradient(135deg, #FDF1EF, #fff)',
        border: '1px solid #F5C6BE',
        borderLeft: '4px solid #C0392B',
        borderRadius: 10,
        padding: '16px 20px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 10, background: '#FDF1EF', border: '1px solid #F5C6BE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Monitor size={22} color="#C0392B" />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#1A1A1A' }}>ActivTrak — Employee Activity Monitor</div>
            <div style={{ fontSize: 12, color: '#888' }}>Real-time productivity tracking across all 45 salespeople · Powered by ActivTrak</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontSize: 11, background: '#EBF5EE', color: '#2D8653', padding: '4px 10px', borderRadius: 20, border: '1px solid #BDE3CB', fontWeight: 600 }}>✓ Connected</span>
          <button onClick={handleSync} style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#fff', border: '1px solid #D6D3CD', borderRadius: 7, padding: '6px 14px', fontSize: 12, color: '#555', cursor: 'pointer', fontWeight: 500 }}>
            <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} /> {syncing ? 'Syncing…' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* ── Summary KPIs ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
        {[
          { label: 'Avg Productivity',  value: `${avgScore}%`,          color: '#C0392B',  icon: <TrendingUp size={16} /> },
          { label: 'Productive Now',    value: totals.productive,        color: '#2D8653',  icon: <CheckCircle size={16} /> },
          { label: 'Unproductive',      value: totals.unproductive,      color: '#C0392B',  icon: <AlertTriangle size={16} /> },
          { label: 'Neutral / Away',    value: totals.neutral,           color: '#B45309',  icon: <Clock size={16} /> },
          { label: 'Offline',           value: totals.offline,           color: '#888',     icon: <WifiOff size={16} /> },
          { label: 'Active Alerts',     value: totals.alerts,            color: '#EF4444',  icon: <AlertTriangle size={16} /> },
        ].map(item => (
          <Card key={item.label} style={{ cursor: 'default' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <div style={{ fontSize: 10, color: '#888', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{item.label}</div>
              <span style={{ color: item.color, opacity: 0.6 }}>{item.icon}</span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 700, color: item.color }}>{item.value}</div>
          </Card>
        ))}
      </div>

      {/* ── Team Productivity Bar ── */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#1A1A1A' }}>Team Productivity Overview — Today</div>
          <span style={{ fontSize: 11, color: '#888' }}>{activityData.length} salespeople tracked</span>
        </div>
        <div style={{ display: 'flex', height: 24, borderRadius: 8, overflow: 'hidden', marginBottom: 10 }}>
          {(['productive', 'neutral', 'unproductive', 'offline'] as ActivityLevel[]).map(s => {
            const count = activityData.filter(a => a.status === s).length;
            const pct = (count / activityData.length) * 100;
            const sc = statusConfig[s];
            return (
              <div key={s} style={{ width: `${pct}%`, background: sc.dot, transition: 'width 0.5s ease', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                title={`${sc.label}: ${count} people`}
              >
                {pct > 8 && <span style={{ fontSize: 11, color: '#fff', fontWeight: 700 }}>{count}</span>}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {(['productive', 'neutral', 'unproductive', 'offline'] as ActivityLevel[]).map(s => {
            const count = activityData.filter(a => a.status === s).length;
            const sc = statusConfig[s];
            return (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: sc.dot }} />
                <span style={{ color: '#555' }}>{sc.label}</span>
                <span style={{ fontWeight: 700, color: sc.color }}>{count}</span>
              </div>
            );
          })}
        </div>
      </Card>

      <ActivTrakDaily />

      {/* ── Controls ── */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#BBBBBB' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search salesperson…"
            style={{ width: '100%', background: '#fff', border: '1px solid #D6D3CD', borderRadius: 7, padding: '7px 12px 7px 30px', color: '#1A1A1A', fontSize: 13 }} />
        </div>
        {(['all', 'productive', 'unproductive', 'neutral', 'offline'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '6px 14px', borderRadius: 7, fontSize: 12, fontWeight: 500, cursor: 'pointer',
            background: filter === f ? '#FDF1EF' : '#fff',
            border: `1px solid ${filter === f ? '#F5C6BE' : '#D6D3CD'}`,
            color: filter === f ? '#C0392B' : '#555',
            textTransform: 'capitalize',
          }}>
            {f === 'all' ? `All (${activityData.length})` : `${statusConfig[f].label} (${activityData.filter(a => a.status === f).length})`}
          </button>
        ))}
        {totals.alerts > 0 && (
          <button onClick={() => setFilter('unproductive')} style={{ padding: '6px 14px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer', background: '#FDF1EF', border: '1px solid #F5C6BE', color: '#C0392B', display: 'flex', alignItems: 'center', gap: 5 }}>
            <AlertTriangle size={13} /> {totals.alerts} Alerts
          </button>
        )}
        <span style={{ fontSize: 12, color: '#888', marginLeft: 'auto' }}>{filtered.length} people</span>
      </div>

      {/* ── Activity Table ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.map(person => {
          const sc = statusConfig[person.status];
          const isExpanded = expanded === person.id;
          const totalTracked = person.productiveTime + person.unproductiveTime + person.neutralTime + person.idleTime;

          return (
            <Card key={person.id} style={{ padding: 0, overflow: 'hidden' }}>
              {/* Row */}
              <div
                onClick={() => setExpanded(isExpanded ? null : person.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', cursor: 'pointer', flexWrap: 'wrap' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#FAFAF9')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                {/* Avatar + status dot */}
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#FDF1EF', border: '2px solid #F5C6BE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12, color: '#C0392B' }}>
                    {person.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div style={{ position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: '50%', background: sc.dot, border: '2px solid #fff' }} />
                </div>

                {/* Name + current app */}
                <div style={{ flex: 1, minWidth: 140 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1A1A1A' }}>{person.name}</div>
                  <div style={{ fontSize: 11, color: '#888', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Monitor size={10} />
                    {person.currentApp}
                  </div>
                </div>

                {/* Status badge */}
                <span style={{ fontSize: 11, background: sc.bg, color: sc.color, padding: '3px 10px', borderRadius: 20, border: `1px solid ${sc.border}`, fontWeight: 600, flexShrink: 0 }}>
                  ● {sc.label}
                </span>

                {/* Productivity score */}
                <div style={{ textAlign: 'center', flexShrink: 0 }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: person.productivityScore >= 70 ? '#2D8653' : person.productivityScore >= 50 ? '#B45309' : '#C0392B' }}>
                    {person.productivityScore}%
                  </div>
                  <div style={{ fontSize: 10, color: '#888' }}>score</div>
                </div>

                {/* Time bar */}
                <div style={{ flex: 1, minWidth: 120, maxWidth: 200 }}>
                  <div style={{ display: 'flex', height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 3 }}>
                    <div style={{ width: `${(person.productiveTime / totalTracked) * 100}%`, background: '#2D8653' }} />
                    <div style={{ width: `${(person.neutralTime / totalTracked) * 100}%`, background: '#B45309' }} />
                    <div style={{ width: `${(person.unproductiveTime / totalTracked) * 100}%`, background: '#C0392B' }} />
                    <div style={{ width: `${(person.idleTime / totalTracked) * 100}%`, background: '#E0DDD8' }} />
                  </div>
                  <div style={{ fontSize: 10, color: '#888' }}>{fmtMins(person.productiveTime)} productive of {person.totalHours}h</div>
                </div>

                {/* Login + last activity */}
                <div style={{ textAlign: 'right', flexShrink: 0, fontSize: 11 }}>
                  <div style={{ color: '#555' }}>In: {person.loginTime}</div>
                  <div style={{ color: '#888' }}>Active: {person.lastActivity}</div>
                </div>

                {/* Alert indicator */}
                <div style={{ width: 20, flexShrink: 0 }}>
                  {person.alerts.length > 0 && <AlertTriangle size={14} color="#C0392B" />}
                </div>

                {/* Expand toggle */}
                <div style={{ color: '#BBBBBB', flexShrink: 0 }}>
                  {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </div>

              {/* Expanded Detail */}
              {isExpanded && (
                <div style={{ borderTop: '1px solid #F0EFED', padding: '16px', background: '#FAFAF9', display: 'flex', gap: 20, flexWrap: 'wrap' }}>

                  {/* Time breakdown */}
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#1A1A1A', marginBottom: 10 }}>Time Breakdown Today</div>
                    {[
                      { label: 'Productive',   value: person.productiveTime,   color: '#2D8653' },
                      { label: 'Neutral',      value: person.neutralTime,      color: '#B45309' },
                      { label: 'Unproductive', value: person.unproductiveTime, color: '#C0392B' },
                      { label: 'Idle',         value: person.idleTime,         color: '#E0DDD8' },
                    ].map(item => (
                      <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7 }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                        <span style={{ fontSize: 12, color: '#555', flex: 1 }}>{item.label}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#1A1A1A' }}>{fmtMins(item.value)}</span>
                        <div style={{ width: 60, height: 4, background: '#F0EFED', borderRadius: 2 }}>
                          <div style={{ height: '100%', width: `${(item.value / totalTracked) * 100}%`, background: item.color, borderRadius: 2 }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Top apps */}
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#1A1A1A', marginBottom: 10 }}>Top Applications</div>
                    {person.topApps.map(app => (
                      <div key={app.app} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7 }}>
                        <div style={{ width: 8, height: 8, borderRadius: 2, background: categoryColors[app.category], flexShrink: 0 }} />
                        <span style={{ fontSize: 12, color: '#555', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{app.app}</span>
                        <span style={{ fontSize: 11, background: `${categoryColors[app.category]}12`, color: categoryColors[app.category], padding: '1px 7px', borderRadius: 10, fontWeight: 500, whiteSpace: 'nowrap' }}>{app.category}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#1A1A1A', whiteSpace: 'nowrap' }}>{fmtMins(app.minutes)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Alerts */}
                  <div style={{ flex: 1, minWidth: 180 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#1A1A1A', marginBottom: 10 }}>
                      {person.alerts.length > 0 ? '⚠️ Alerts' : '✅ No Alerts'}
                    </div>
                    {person.alerts.length > 0 ? (
                      person.alerts.map((alert, i) => (
                        <div key={i} style={{ background: '#FDF1EF', border: '1px solid #F5C6BE', borderRadius: 7, padding: '8px 10px', marginBottom: 6, fontSize: 12, color: '#C0392B', display: 'flex', gap: 6 }}>
                          <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                          {alert}
                        </div>
                      ))
                    ) : (
                      <div style={{ fontSize: 12, color: '#2D8653' }}>All activity within normal range</div>
                    )}

                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#1A1A1A', marginBottom: 6 }}>Productive hours, last 7 days</div>
                      <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end', height: 46 }}>
                        {personWeek(activityData.findIndex(a => a.id === person.id)).map((d, k) => (
                          <div key={k} style={{ flex: 1, textAlign: 'center' }} title={d.day + ': ' + d.hours + 'h'}>
                            <div style={{ height: Math.round((d.hours / 6) * 34), background: '#2D8653', borderRadius: 3, opacity: 0.85 }} />
                            <div style={{ fontSize: 9, color: '#888', marginTop: 2 }}>{d.day}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#1A1A1A', marginBottom: 6 }}>Productive hours, last 7 days</div>
                      <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end', height: 46 }}>
                        {personWeek(activityData.findIndex(a => a.id === person.id)).map((d, k) => (
                          <div key={k} style={{ flex: 1, textAlign: 'center' }} title={`: h`}>
                            <div style={{ height: Math.round((d.hours / 6) * 34), background: '#2D8653', borderRadius: 3, opacity: 0.85 }} />
                            <div style={{ fontSize: 9, color: '#888', marginTop: 2 }}>{d.day}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={{ marginTop: 12, fontSize: 11, color: '#888', borderTop: '1px solid #F0EFED', paddingTop: 10 }}>
                      <div>Login: <strong style={{ color: '#1A1A1A' }}>{person.loginTime}</strong></div>
                      <div>Last active: <strong style={{ color: '#1A1A1A' }}>{person.lastActivity}</strong></div>
                      <div>Total tracked: <strong style={{ color: '#1A1A1A' }}>{person.totalHours}h</strong></div>
                    </div>
                  </div>

                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* ── ActivTrak Disclaimer ── */}
      <div style={{ background: '#FAFAF9', border: '1px solid #E8E6E2', borderRadius: 8, padding: '12px 16px', fontSize: 11, color: '#888', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        <Eye size={13} style={{ flexShrink: 0, marginTop: 1, color: '#BBBBBB' }} />
        <span>
          <strong style={{ color: '#555' }}>ActivTrak Integration:</strong> Activity data is collected in accordance with company policy and applicable law. Employees are notified that monitoring software is in use. Data is used for productivity insights and coaching purposes only. For configuration and privacy settings, visit the ActivTrak Admin Console.
        </span>
      </div>

    </div>
  );
};
