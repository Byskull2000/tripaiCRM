import { describe, expect, it } from 'vitest';
import { AGING_DAYS } from './insights';
import { vehicles } from './mockData';
import type { Vehicle } from './mockData';
import { AUCTION_FEE, carMoney, DAYS_TO_SELL_AFTER_CUT, HOLDING_PER_DAY, profitSummary, stockMoney } from './profit';

const car = (over: Partial<Vehicle>): Vehicle => ({ ...vehicles[0], status: 'available', price: 40000, cost: 37000, marketValue: 36000, daysOnLot: 10, ...over });

describe('profit of a car', () => {
  it('takes the cost and every day on the lot off the price', () => {
    const m = carMoney(car({ daysOnLot: 10 }));
    expect(m.margin).toBe(3000);
    expect(m.holding).toBe(400);
    expect(m.profit).toBe(2600);
  });

  it('compares both ways out with the money each one leaves', () => {
    const m = carMoney(car({ daysOnLot: 70 }));
    expect(m.loweredPrice).toBe(38800);
    expect(m.profitIfLowered).toBe(38800 - 37000 - 70 * HOLDING_PER_DAY - DAYS_TO_SELL_AFTER_CUT * HOLDING_PER_DAY);
    expect(m.profitAtAuction).toBe(36000 - AUCTION_FEE - 37000 - 70 * HOLDING_PER_DAY);
  });

  it('keeps a car that earns until the day it gets old', () => {
    expect(carMoney(car({ daysOnLot: AGING_DAYS })).action).toBe('keep');
    expect(carMoney(car({ daysOnLot: AGING_DAYS + 1 })).action).not.toBe('keep');
  });

  it('does not keep a new car that already loses money', () => {
    expect(carMoney(car({ cost: 39900, daysOnLot: 5 })).action).not.toBe('keep');
  });

  it('chooses the auction only when it leaves more than lowering the price', () => {
    expect(carMoney(car({ daysOnLot: 70, marketValue: 36000 })).action).toBe('lower');
    expect(carMoney(car({ daysOnLot: 70, marketValue: 39500 })).action).toBe('auction');
  });
});

describe('profit of the stock', () => {
  it('has every car for sale once, the worst first', () => {
    expect(stockMoney).toHaveLength(vehicles.filter(v => v.status === 'available').length);
    expect(stockMoney.map(r => r.profit)).toEqual(stockMoney.map(r => r.profit).toSorted((a, b) => a - b));
  });

  it('always recommends the option that leaves more', () => {
    for (const r of stockMoney.filter(row => row.action !== 'keep')) {
      const chosen = r.action === 'auction' ? r.profitAtAuction : r.profitIfLowered;
      expect(chosen).toBe(Math.max(r.profitAtAuction, r.profitIfLowered));
    }
  });

  it('adds up in the summary', () => {
    const toMove = stockMoney.filter(r => r.action !== 'keep').length;
    expect(profitSummary.toMove).toBe(toMove);
    expect(profitSummary.weeklyWait).toBe(toMove * HOLDING_PER_DAY * 7);
    // A car that loses money is always one of the cars to move.
    expect(profitSummary.losing).toBeLessThanOrEqual(toMove);
  });
});
