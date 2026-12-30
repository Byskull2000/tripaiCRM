// Synthetic activity of each salesperson today (no real employee data).
import { salespeople } from './mockData';

export type ActivityLevel = 'productive' | 'unproductive' | 'neutral' | 'offline';

export interface AppUsage {
  app: string;
  category: 'CRM' | 'Communication' | 'Productive' | 'Unproductive' | 'Other';
  minutes: number;
}

export interface SalespersonActivity {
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
  { app: 'NEO CONNECT CRM', category: 'CRM',           minutes: 0 },
  { app: 'TripAI Dashboard', category: 'CRM',           minutes: 0 },
  { app: 'CDK Global',       category: 'CRM',           minutes: 0 },
  { app: 'Gmail / Email',    category: 'Communication', minutes: 0 },
  { app: 'Phone Dialer',     category: 'Communication', minutes: 0 },
  { app: 'Microsoft Teams',  category: 'Communication', minutes: 0 },
  { app: 'Google Chrome',    category: 'Productive',    minutes: 0 },
  { app: 'DocuSign',         category: 'Productive',    minutes: 0 },
  { app: 'YouTube',          category: 'Unproductive',  minutes: 0 },
  { app: 'ESPN',             category: 'Unproductive',  minutes: 0 },
  { app: 'Facebook (personal)', category: 'Unproductive', minutes: 0 },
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

export const activityData: SalespersonActivity[] = salespeople.map((sp, i) => buildActivity(sp, i));
