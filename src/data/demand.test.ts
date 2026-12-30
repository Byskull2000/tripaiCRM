import { describe, expect, it } from 'vitest';
import { adviceFor, alternativeFor, belowMarket, demand, listings, listingsFor, modelOf, stockFor, stockNote, withAdvice } from './demand';
import { openLeads } from './insights';
import { vehicles } from './mockData';

const missing = demand.filter(d => d.customers.length && !d.available.length);

describe('what to buy', () => {
  it.each([
    // customers, for sale, over 60 days, advice
    [5, 0, 0, 'buy'],
    [1, 0, 0, 'buy'],
    [5, 5, 0, 'buy'],
    [5, 4, 2, 'offer'],
    [1, 1, 0, 'enough'],
    [4, 6, 1, 'enough'],
    [0, 0, 0, 'enough'],
    [0, 4, 0, 'stop'],
    [2, 8, 3, 'stop'],
    [2, 7, 3, 'enough'],
  ] as const)('%i customers and %i cars, %i of them old: %s', (customers, available, aging, advice) => {
    expect(adviceFor(customers, available, aging)).toBe(advice);
  });

  it('counts every open lead and every available car exactly once', () => {
    expect(demand.flatMap(d => d.customers)).toHaveLength(openLeads.length);
    expect(demand.flatMap(d => d.available)).toHaveLength(vehicles.filter(v => v.status === 'available').length);
    expect(new Set(demand.map(d => d.model)).size).toBe(demand.length);
  });
});

describe('when the car a customer wants is not here', () => {
  it('has at least one case in the sample data', () => {
    expect(missing.length).toBeGreaterThan(0);
  });

  it('offers an available car of another model', () => {
    for (const lead of missing.flatMap(d => d.customers)) {
      const { available, alternative } = stockFor(lead);
      expect(available).toBe(0);
      expect(alternative?.status).toBe('available');
      expect(alternative && modelOf(alternative)).not.toBe(lead.vehicleInterest);
      expect(stockNote(lead)).toContain('none for sale');
    }
  });

  it('prefers the same model of another year, closest to the budget', () => {
    const wanted = '2025 Toyota RAV4';
    const same = vehicles.filter(v => v.status === 'available' && modelOf(v) === '2024 Toyota RAV4');
    const pick = alternativeFor({ vehicleInterest: wanted, budget: 33000 });
    expect(same).toContain(pick);
    for (const v of same) expect(Math.abs(pick!.price - 33000)).toBeLessThanOrEqual(Math.abs(v.price - 33000));
  });

  it('never offers a car that is sold, reserved or in service', () => {
    for (const d of demand) for (let budget = 25000; budget <= 80000; budget += 2500) {
      expect(alternativeFor({ vehicleInterest: d.model, budget })?.status ?? 'available').toBe('available');
    }
  });

  it('does not invent a car for a model it does not know', () => {
    const lead = { vehicleInterest: '1998 Fiat Multipla', budget: 5000 };
    expect(stockFor(lead)).toEqual({ available: 0, alternative: undefined });
    expect(stockNote(lead)).toBe('You have none for sale.');
  });
});

describe('cars for sale elsewhere', () => {
  it('only suggests models that are worth buying, the best price first', () => {
    expect(new Set(listings.map(l => l.model))).toEqual(new Set(withAdvice('buy').map(d => d.model)));
    for (const d of withAdvice('buy')) {
      const savings = listingsFor(d.model).map(belowMarket);
      expect(savings).toEqual(savings.toSorted((a, b) => b - a));
    }
  });
});
