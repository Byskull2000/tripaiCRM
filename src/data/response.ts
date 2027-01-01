// How fast the team answers a new customer, and how many customers miss their appointment.
// Reply times and missed appointments are sample figures: the real ones come from NEO CONNECT and the calendar.
import { leads, salespeople } from './mockData';
import type { Lead, Message, Salesperson } from './mockData';

/** Minutes to give the first answer to a new customer. */
export const REPLY_GOAL = 15;

export function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const sorted = xs.toSorted((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** 8 min, 1h, 2h 5m */
export function duration(minutes: number): string {
  const m = Math.round(minutes);
  if (m < 60) return `${m} min`;
  return m % 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m / 60}h`;
}

const share = (part: number, whole: number) => (whole ? (part / whole) * 100 : 0);
const replyTimes = (rows: Lead[]) => rows.flatMap(l => (l.firstReplyMinutes === null ? [] : [l.firstReplyMinutes]));
const inGoal = (times: number[]) => share(times.filter(t => t <= REPLY_GOAL).length, times.length);

/** The customer behind each message nobody has answered (see inbox.ts). */
export const waitingCustomers = (waiting: readonly Message[]): { message: Message; lead: Lead }[] => waiting.flatMap(message => {
  const lead = leads.find(l => l.id === message.leadId);
  return lead ? [{ message, lead }] : [];
});

export interface ResponseRow {
  person: Salesperson;
  /** Customers who got a first answer. */
  answered: number;
  /** Half of the answers were faster than this; null without answers. */
  typical: number | null;
  inGoal: number;
  waiting: number;
  missedRate: number;
}

const answerRows = salespeople.map(person => {
  const times = replyTimes(leads.filter(l => l.assignedTo === person.name));
  return {
    person,
    answered: times.length,
    typical: median(times),
    inGoal: inGoal(times),
    missedRate: share(person.noShowsMTD, person.appointmentsMTD),
  };
});

export const responseRows = (customers: readonly { lead: Lead }[]): ResponseRow[] =>
  answerRows.map(row => ({ ...row, waiting: customers.filter(c => c.lead.assignedTo === row.person.name).length }));

const times = replyTimes(leads);
const total = (pick: (p: Salesperson) => number) => salespeople.reduce((s, p) => s + pick(p), 0);

export const responseSummary = {
  typical: median(times) ?? 0,
  inGoal: inGoal(times),
  missed: total(p => p.noShowsMTD),
  appointments: total(p => p.appointmentsMTD),
  missedRate: share(total(p => p.noShowsMTD), total(p => p.appointmentsMTD)),
};

/** How many first answers fall in each range. Every answer is in exactly one. */
export const replyRanges = [
  { label: `Within ${REPLY_GOAL} min`, from: 0, to: REPLY_GOAL },
  { label: `${REPLY_GOAL} min to 1 hour`, from: REPLY_GOAL, to: 60 },
  { label: '1 to 3 hours', from: 60, to: 180 },
  { label: 'Over 3 hours', from: 180, to: Infinity },
].map(({ label, from, to }) => ({ label, count: times.filter(t => t > from && t <= to).length }));
