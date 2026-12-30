import { describe, expect, it } from 'vitest';
import { adResult, adResults, adSummary, budgetMove } from './adProfit';
import { campaigns } from './marketing';
import type { Campaign } from './marketing';

const campaign = (over: Partial<Campaign>): Campaign => ({ ...campaigns[0], status: 'active', spent: 1000, sales: 2, carProfit: 2500, ...over });

describe('result of a campaign', () => {
  it('goes from the ads to the money the cars left', () => {
    const r = adResult(campaign({}));
    expect(r.costPerSale).toBe(500);
    expect(r.profit).toBe(1500);
    expect(r.perDollar).toBe(2.5);
    expect(r.verdict).toBe('keep');
  });

  it.each([[3000, 'grow'], [2999, 'keep'], [1000, 'keep'], [999, 'fix']] as const)('car profit of %i for 1000 in ads: %s', (carProfit, verdict) => {
    expect(adResult(campaign({ carProfit })).verdict).toBe(verdict);
  });

  it('has no cost per car without sales, and does not divide by zero', () => {
    expect(adResult(campaign({ sales: 0, carProfit: 0 })).costPerSale).toBeNull();
    expect(adResult(campaign({ spent: 0, sales: 0, carProfit: 0 }))).toMatchObject({ perDollar: 0, profit: 0, verdict: 'keep' });
  });
});

describe('all campaigns', () => {
  it('adds up in the summary', () => {
    expect(adSummary.profit).toBe(adResults.reduce((s, r) => s + r.profit, 0));
    expect(adSummary.costPerSale).toBeCloseTo(adSummary.spent / adSummary.sales);
  });

  it('never sells more cars than leads', () => {
    for (const c of campaigns) expect(c.sales).toBeLessThanOrEqual(c.leads);
  });

  it('moves money only between running campaigns, from one that loses to one that earns well', () => {
    const loses = campaign({ id: 'a', carProfit: 100 });
    const paused = campaign({ id: 'b', carProfit: 0, status: 'paused' });
    const earns = campaign({ id: 'c', carProfit: 5000 });
    const move = budgetMove([paused, earns, loses].map(adResult));
    expect(move?.from.campaign.id).toBe('a');
    expect(move?.to.campaign.id).toBe('c');
    expect(budgetMove([paused, earns].map(adResult))).toBeNull();
  });
});
