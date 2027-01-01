import { describe, expect, it } from 'vitest';
import { agingVehicles, byTimeForSale, byUrgency, isOpen, leadHealth } from './insights';
import { leads, vehicles } from './mockData';

describe('order of the leads', () => {
  it('puts at risk first, then cooling, healthy and closed', () => {
    const rank = [...leads].sort(byUrgency).map(l => (isOpen(l) ? ['risk', 'cooling', 'healthy'].indexOf(leadHealth(l)) : 3));
    expect(rank).toEqual([...rank].sort());
  });
});

describe('order of the stock', () => {
  it('starts with the cars for sale that are getting old', () => {
    const first = [...vehicles].sort(byTimeForSale).slice(0, agingVehicles.length);
    expect(new Set(first)).toEqual(new Set(agingVehicles));
  });
});
