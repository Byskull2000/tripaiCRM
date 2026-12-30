// What each car really leaves, and what to do with the ones that wait too long.
// Costs and market values are sample figures: the real ones come from CDK and Cox MMR.
import type { StatusMeta } from '../lib/status';
import { AGING_DAYS } from './insights';
import { vehicles } from './mockData';
import type { Vehicle } from './mockData';

/** Dollars it costs to keep one car on the lot for a day: loan interest, insurance, space, lost value. */
export const HOLDING_PER_DAY = 40;
/** Share taken off the price when a car needs a push, and the days it usually takes to sell after that. */
export const PRICE_CUT = 0.03;
export const DAYS_TO_SELL_AFTER_CUT = 30;
/** What the auction charges the seller. */
export const AUCTION_FEE = 400;

export type CarAction = 'keep' | 'lower' | 'auction';

export const carAction: Record<CarAction, StatusMeta> = {
  keep: { label: 'Keep', tone: 'good' },
  lower: { label: 'Lower the price', tone: 'warn' },
  auction: { label: 'Send to auction', tone: 'bad' },
};

export interface CarMoney {
  /** Price minus cost, before the days on the lot. */
  margin: number;
  /** What it has cost to keep it so far. */
  holding: number;
  /** What is left if it sells today at its price. */
  profit: number;
  loweredPrice: number;
  /** What would be left after a price cut, counting the days it still takes to sell. */
  profitIfLowered: number;
  /** What would be left if it goes to auction today. */
  profitAtAuction: number;
  action: CarAction;
}

export function carMoney(v: Vehicle): CarMoney {
  const holding = v.daysOnLot * HOLDING_PER_DAY;
  const margin = v.price - v.cost;
  const profit = margin - holding;
  const loweredPrice = Math.round((v.price * (1 - PRICE_CUT)) / 100) * 100;
  const profitIfLowered = loweredPrice - v.cost - holding - DAYS_TO_SELL_AFTER_CUT * HOLDING_PER_DAY;
  const profitAtAuction = v.marketValue - AUCTION_FEE - v.cost - holding;
  // A car stays while it still earns and has not been here too long. After that, whatever leaves more money.
  const action = v.daysOnLot <= AGING_DAYS && profit > 0 ? 'keep' : profitAtAuction > profitIfLowered ? 'auction' : 'lower';
  return { margin, holding, profit, loweredPrice, profitIfLowered, profitAtAuction, action };
}

const total = (xs: number[]) => xs.reduce((s, x) => s + x, 0);

/** Every car for sale with its money, the ones that leave the least first. */
export const stockMoney = vehicles
  .filter(v => v.status === 'available')
  .map(car => ({ car, ...carMoney(car) }))
  .sort((a, b) => a.profit - b.profit);
export type StockRow = (typeof stockMoney)[number];

const toMove = stockMoney.filter(r => r.action !== 'keep');
const sold = vehicles.filter(v => v.status === 'sold').map(carMoney);

export const profitSummary = {
  /** Paid for the cars that are for sale now. */
  invested: total(stockMoney.map(r => r.car.cost)),
  /** Cars that would leave nothing, or less, if they sold today at their price. */
  losing: stockMoney.filter(r => r.profit <= 0).length,
  toMove: toMove.length,
  /** What another week of waiting costs for the cars that should move. */
  weeklyWait: toMove.length * HOLDING_PER_DAY * 7,
  /** Average of the cars marked as sold, after the days they spent on the lot. */
  perSoldCar: Math.round(total(sold.map(m => m.profit)) / Math.max(1, sold.length)),
};
