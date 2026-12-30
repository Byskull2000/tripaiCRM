// What each campaign leaves once the cars are sold, not only what a lead costs.
// Sales and profit per campaign are sample figures: the real ones come from matching CDK sales with the leads.
import type { StatusMeta } from '../lib/status';
import { campaigns } from './marketing';
import type { Campaign } from './marketing';

export type AdVerdict = 'grow' | 'keep' | 'fix';

export const adVerdict: Record<AdVerdict, StatusMeta> = {
  grow: { label: 'Earns well', tone: 'good' },
  keep: { label: 'Earns', tone: 'neutral' },
  fix: { label: 'Loses money', tone: 'bad' },
};

/** Dollars of car profit for each ad dollar from which a campaign deserves more budget. */
export const GOOD_RETURN = 3;

export interface AdResult {
  campaign: Campaign;
  /** null while it has not sold any car. */
  costPerSale: number | null;
  /** Profit of the cars it sold, minus the ads. */
  profit: number;
  /** Dollars of car profit for each ad dollar. */
  perDollar: number;
  verdict: AdVerdict;
}

export function adResult(campaign: Campaign): AdResult {
  const { spent, sales, carProfit } = campaign;
  const profit = carProfit - spent;
  const perDollar = spent ? carProfit / spent : 0;
  return {
    campaign, profit, perDollar,
    costPerSale: sales ? spent / sales : null,
    verdict: profit < 0 ? 'fix' : perDollar >= GOOD_RETURN ? 'grow' : 'keep',
  };
}

/** Best profit first. */
export const adResults = campaigns.map(adResult).sort((a, b) => b.profit - a.profit);

const total = (pick: (c: Campaign) => number) => campaigns.reduce((s, c) => s + pick(c), 0);

export const adSummary = {
  spent: total(c => c.spent),
  sales: total(c => c.sales),
  costPerSale: total(c => c.spent) / Math.max(1, total(c => c.sales)),
  profit: total(c => c.carProfit - c.spent),
};

/** Moves budget between running campaigns: from the one that loses the most to the one with the best return. */
export function budgetMove(results: AdResult[]): { from: AdResult; to: AdResult } | null {
  const active = results.filter(r => r.campaign.status === 'active');
  const from = active.filter(r => r.verdict === 'fix').sort((a, b) => a.profit - b.profit)[0];
  const to = active.filter(r => r.verdict === 'grow').sort((a, b) => b.perDollar - a.perDollar)[0];
  return from && to ? { from, to } : null;
}
