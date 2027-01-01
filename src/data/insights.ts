// What the manager should look at first. Everything here is calculated from the demo records,
// so the dashboard, the leads screen and the sidebar always show the same numbers.
import { daysSince } from '../lib/format';
import type { StatusMeta } from '../lib/status';
import { leads, monthlySalesData, vehicles } from './mockData';
import type { Lead, Vehicle } from './mockData';

// ─── Lead health: how long since we last talked to the customer ──────────────

export type Health = 'healthy' | 'cooling' | 'risk';

/** Days without contact from which a lead is cooling, and from which it is at risk. */
export const COOLING_DAYS = 4;
export const RISK_DAYS = 10;

export const healthMeta: Record<Health, StatusMeta> = {
  healthy: { label: 'Healthy', tone: 'good' },
  cooling: { label: 'Cooling', tone: 'warn' },
  risk: { label: 'At risk', tone: 'bad' },
};

export const isOpen = (l: Lead) => l.status !== 'won' && l.status !== 'lost';
export const quietDays = (l: Lead) => Math.max(0, daysSince(l.lastContact));

export function leadHealth(l: Lead): Health {
  const quiet = quietDays(l);
  return quiet >= RISK_DAYS ? 'risk' : quiet >= COOLING_DAYS ? 'cooling' : 'healthy';
}

/** The next useful step for each stage. */
export const nextStep: Record<Lead['status'], string> = {
  new: 'Call now',
  contacted: 'Call again',
  qualified: 'Book test drive',
  proposal: 'Review offer',
  won: 'Say thanks',
  lost: 'Ask why',
};

const budget = (rows: Lead[]) => rows.reduce((s, l) => s + l.budget, 0);

export const openLeads = leads.filter(isOpen);
export const pipelineValue = budget(openLeads);

export const pipelineHealth = (['healthy', 'cooling', 'risk'] as Health[]).map(health => {
  const rows = openLeads.filter(l => leadHealth(l) === health);
  return { health, count: rows.length, value: budget(rows) };
});
export const atRisk = pipelineHealth.find(h => h.health === 'risk')!;

/** Leads at risk, the ones with the most to lose first (budget weighted by score). */
export const focusLeads = openLeads
  .filter(l => leadHealth(l) === 'risk')
  .sort((a, b) => b.budget * b.score - a.budget * a.score);

const urgency = (l: Lead) => (isOpen(l) ? { risk: 0, cooling: 1, healthy: 2 }[leadHealth(l)] : 3);

/** Order of a list of leads: at risk, cooling, healthy and then closed; in each, the most to lose first. */
export const byUrgency = (a: Lead, b: Lead) => urgency(a) - urgency(b) || b.budget * b.score - a.budget * a.score;

// ─── Growth against last month ────────────────────────────────────────────────

const [lastMonth, thisMonth] = monthlySalesData.slice(-2);
const change = (now: number, before: number) => (now / before - 1) * 100;

export const growth = {
  revenue: change(thisMonth.revenue, lastMonth.revenue),
  units: change(thisMonth.sales, lastMonth.sales),
  dealValue: change(thisMonth.revenue / thisMonth.sales, lastMonth.revenue / lastMonth.sales),
};

// ─── Stock that is getting old ────────────────────────────────────────────────

/** Days on the lot from which a vehicle needs a price review. */
export const AGING_DAYS = 60;
export const agingVehicles = vehicles.filter(v => v.status === 'available' && v.daysOnLot > AGING_DAYS);

const stockOrder: Record<Vehicle['status'], number> = { available: 0, reserved: 1, service: 2, sold: 3 };

/** Order of the stock: what is still for sale first, and there the longest on the lot. */
export const byTimeForSale = (a: Vehicle, b: Vehicle) => stockOrder[a.status] - stockOrder[b.status] || b.daysOnLot - a.daysOnLot;

// ─── Ads waiting for the manager ──────────────────────────────────────────────

/** Mirrors the queue of the MEI Ads app (see ../../../mei-ads). The counts are illustrative. */
export const adQueue = { waiting: 14, approved: 4, queued: 12, posted: 10 };
export const adTotal = Object.values(adQueue).reduce((s, n) => s + n, 0);
