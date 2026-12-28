// Synthetic ActivTrak daily activity data (deterministic, no real employee data)

function rnd(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export interface DailyPoint {
  date: string;       // e.g. "Dec 21"
  weekday: string;    // e.g. "Mon"
  productive: number; // avg hours per person
  neutral: number;
  unproductive: number;
  idle: number;
  score: number;      // avg productivity %
  activePeople: number;
}

export interface HourPoint {
  hour: string;
  active: number; // % of team active
  crm: number;    // % of team in CRM/phone
}

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Last `days` business days of team-level activity, oldest first. */
export function teamDaily(days: number): DailyPoint[] {
  const out: DailyPoint[] = [];
  const d = new Date();
  let i = 0;
  while (out.length < days) {
    const day = new Date(d);
    day.setDate(d.getDate() - i);
    i++;
    const dow = day.getDay();
    if (dow === 0 || dow === 6) continue;
    const s = day.getFullYear() * 400 + day.getMonth() * 31 + day.getDate();
    const productive = +(3.6 + rnd(s) * 1.6).toFixed(1);
    const neutral = +(0.8 + rnd(s + 1) * 0.5).toFixed(1);
    const unproductive = +(0.2 + rnd(s + 2) * 0.5).toFixed(1);
    const idle = +(0.6 + rnd(s + 3) * 0.6).toFixed(1);
    const total = productive + neutral + unproductive + idle;
    out.unshift({
      date: `${monthNames[day.getMonth()]} ${day.getDate()}`,
      weekday: dayNames[dow],
      productive, neutral, unproductive, idle,
      score: Math.round((productive / total) * 100),
      activePeople: 36 + Math.floor(rnd(s + 4) * 9),
    });
  }
  return out;
}

/** Hour-by-hour team activity for today, 8 AM to 6 PM. */
export function teamHourly(): HourPoint[] {
  const base = new Date();
  const s = base.getFullYear() * 400 + base.getMonth() * 31 + base.getDate();
  const shape = [0.55, 0.85, 0.92, 0.88, 0.6, 0.7, 0.9, 0.86, 0.78, 0.55, 0.35];
  return shape.map((v, i) => {
    const h = 8 + i;
    const label = `${h > 12 ? h - 12 : h}${h >= 12 ? 'p' : 'a'}`;
    const active = Math.round(Math.min(98, v * 100 + (rnd(s + i) - 0.5) * 8));
    return { hour: label, active, crm: Math.round(active * (0.6 + rnd(s + i + 50) * 0.2)) };
  });
}

/** Last 7 business days of productive hours for one salesperson. */
export function personWeek(personIndex: number): { day: string; hours: number }[] {
  return teamDaily(7).map((d, k) => ({
    day: d.weekday,
    hours: +(Math.max(1.5, d.productive + (rnd(personIndex * 17 + k) - 0.5) * 2.4)).toFixed(1),
  }));
}

export const teamTopApps = [
  { app: 'NEO CONNECT CRM', hours: 118, category: 'CRM' },
  { app: 'Phone / Amazon Connect', hours: 96, category: 'Communication' },
  { app: 'TripAI Dashboard', hours: 74, category: 'CRM' },
  { app: 'Gmail / Email', hours: 61, category: 'Communication' },
  { app: 'CDK Global', hours: 52, category: 'CRM' },
  { app: 'Google Chrome', hours: 47, category: 'Productive' },
  { app: 'YouTube', hours: 9, category: 'Unproductive' },
];
