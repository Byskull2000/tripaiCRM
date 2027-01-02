import { localDate } from '../data/mockData';

/** $37,400, −$1,235 */
export const money = (n: number) => `${Math.round(n) < 0 ? '−' : ''}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;

/** $14.3M, $42K, $950 */
export const compactMoney = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `$${Math.round(n / 1_000)}K` : `$${Math.round(n)}`;

/** 1.1M, 143K, 4.6K, 950 */
export const compact = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M`
  : n >= 10_000 ? `${Math.round(n / 1_000)}K`
  : n >= 1_000 ? `${(n / 1_000).toFixed(1)}K`
  : String(Math.round(n));

export const percent = (n: number) => `${n.toFixed(1)}%`;

/** 1 customer, 5 customers */
export const counted = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Parses YYYY-MM-DD as a local date (new Date(string) would read it as UTC). */
function parseDay(day: string): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Whole days from `day` until today; negative when `day` is in the future. */
export const daysSince = (day: string) =>
  Math.round((parseDay(localDate()).getTime() - parseDay(day).getTime()) / 86_400_000);

/** Dec 21 */
export const shortDate = (day: string) => parseDay(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/** Dec 21, 2026 */
export const fullDate = (day: string) => parseDay(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/** Today, Tomorrow, or Wed, Dec 30 */
export function dayLabel(day: string): string {
  const ago = daysSince(day);
  if (ago === 0) return 'Today';
  if (ago === -1) return 'Tomorrow';
  if (ago === 1) return 'Yesterday';
  return parseDay(day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

/** Today, Yesterday, 12d ago */
export function agoLabel(day: string): string {
  const ago = daysSince(day);
  return ago <= 0 ? 'Today' : ago === 1 ? 'Yesterday' : `${ago}d ago`;
}

export const initials = (name: string) => name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
