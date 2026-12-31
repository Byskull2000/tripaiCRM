// What customers ask for against what is on the lot: what to buy, what to offer and what to stop buying.
import { Ban, CircleCheck, Megaphone, ShoppingCart } from 'lucide-react';
import type { StatusMeta } from '../lib/status';
import { AGING_DAYS, openLeads } from './insights';
import { vehicles } from './mockData';
import type { Lead, Vehicle } from './mockData';

export type DemandAdvice = 'buy' | 'offer' | 'enough' | 'stop';

export const demandAdvice: Record<DemandAdvice, StatusMeta> = {
  buy: { label: 'Buy more', tone: 'info', icon: ShoppingCart },
  offer: { label: 'Offer what you have', tone: 'warn', icon: Megaphone },
  enough: { label: 'Enough', tone: 'good', icon: CircleCheck },
  stop: { label: 'Stop buying', tone: 'neutral', icon: Ban },
};

/** From this many cars per interested customer, there is no need to buy more. */
export const TOO_MANY_PER_CUSTOMER = 4;

export const modelOf = (v: Pick<Vehicle, 'year' | 'make' | 'model'>) => `${v.year} ${v.make} ${v.model}`;

/** `aging` is how many of the available cars have been on the lot too long. */
export function adviceFor(customers: number, available: number, aging: number): DemandAdvice {
  // At least one customer per car: buy, unless there is one here already that nobody has managed to sell.
  // A single customer is not a reason to buy when there is a car to show.
  if (customers >= Math.max(available, available ? 2 : 1)) return aging > 0 ? 'offer' : 'buy';
  if (available >= TOO_MANY_PER_CUSTOMER * Math.max(1, customers)) return 'stop';
  return 'enough';
}

export interface ModelDemand {
  model: string;
  customers: Lead[];
  /** Cars for sale, the oldest on the lot first. */
  available: Vehicle[];
  /** Average price of this model in the records, sold cars included. */
  usualPrice: number;
  advice: DemandAdvice;
}

const order: DemandAdvice[] = ['buy', 'offer', 'stop', 'enough'];

export const demand: ModelDemand[] = [...new Set([...vehicles.map(modelOf), ...openLeads.map(l => l.vehicleInterest)])]
  .map(model => {
    const all = vehicles.filter(v => modelOf(v) === model);
    const available = all.filter(v => v.status === 'available').sort((a, b) => b.daysOnLot - a.daysOnLot);
    const customers = openLeads.filter(l => l.vehicleInterest === model);
    return {
      model, customers, available,
      usualPrice: Math.round(all.reduce((s, v) => s + v.price, 0) / Math.max(1, all.length)),
      advice: adviceFor(customers.length, available.length, available.filter(v => v.daysOnLot > AGING_DAYS).length),
    };
  })
  .sort((a, b) => order.indexOf(a.advice) - order.indexOf(b.advice)
    || (a.advice === 'stop' ? b.available.length - a.available.length : b.customers.length - a.customers.length));

export const demandOf = (model: string) => demand.find(d => d.model === model);
export const withAdvice = (advice: DemandAdvice) => demand.filter(d => d.advice === advice);

// ─── The closest car we do have, when the one a customer wants is not here ────

/** The same model of another year, or one of the same category, with the price closest to the budget. */
export function alternativeFor(lead: Pick<Lead, 'vehicleInterest' | 'budget'>): Vehicle | undefined {
  const sample = vehicles.find(v => modelOf(v) === lead.vehicleInterest);
  if (!sample) return undefined;
  const others = vehicles.filter(v => v.status === 'available' && modelOf(v) !== lead.vehicleInterest);
  const sameModel = others.filter(v => v.make === sample.make && v.model === sample.model);
  const pool = sameModel.length ? sameModel : others.filter(v => v.category === sample.category);
  return pool.toSorted((a, b) => Math.abs(a.price - lead.budget) - Math.abs(b.price - lead.budget))[0];
}

/** Cars for sale of the model a customer wants and, when there are none, the closest one we do have. */
export function stockFor(lead: Pick<Lead, 'vehicleInterest' | 'budget'>): { available: number; alternative?: Vehicle } {
  const available = demandOf(lead.vehicleInterest)?.available.length ?? 0;
  return available ? { available } : { available, alternative: alternativeFor(lead) };
}

/** "You have 6 for sale." or the closest car when there are none. */
export function stockNote(lead: Pick<Lead, 'vehicleInterest' | 'budget'>): string {
  const { available, alternative } = stockFor(lead);
  if (available) return `You have ${available} for sale.`;
  return alternative ? `You have none for sale. The closest is a ${modelOf(alternative)}.` : 'You have none for sale.';
}

// ─── Cars for sale elsewhere ─────────────────────────────────────────────────

/** A car the dealer could buy. Sample data, with the fields that MEI Acquisition already collects. */
export interface Listing {
  id: string;
  model: string;
  source: 'Craigslist' | 'Facebook Marketplace' | 'MarketCheck';
  city: string;
  price: number;
  /** Cox MMR: the average price at wholesale auctions. */
  marketValue: number;
  mileage: number;
}

const sources: Listing['source'][] = ['Craigslist', 'Facebook Marketplace', 'MarketCheck'];
const cities = ['Fort Worth', 'Plano', 'Arlington', 'Irving', 'Denton', 'Garland', 'McKinney'];
/** Asking price and market value, as shares of the usual sale price. */
const offers = [{ price: 0.85, value: 0.9 }, { price: 0.89, value: 0.9 }, { price: 0.93, value: 0.89 }];

/** How much less than the market value they ask. Same order that MEI Acquisition uses. */
export const belowMarket = (l: Listing) => l.marketValue - l.price;

export const listings: Listing[] = withAdvice('buy').flatMap((d, m) => offers.map((offer, i) => ({
  id: `${d.model}-${i}`,
  model: d.model,
  source: sources[(m + i) % sources.length],
  city: cities[(m * 3 + i) % cities.length],
  price: Math.round((d.usualPrice * (offer.price + (m % 4) * 0.005)) / 100) * 100,
  marketValue: Math.round((d.usualPrice * offer.value) / 100) * 100,
  mileage: 6000 + ((m * 5 + i * 7) % 11) * 1900,
})));

export const listingsFor = (model: string) => listings.filter(l => l.model === model).sort((a, b) => belowMarket(b) - belowMarket(a));
