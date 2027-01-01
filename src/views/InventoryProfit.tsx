import { CarFront, CircleDollarSign, Hourglass, Wallet } from 'lucide-react';
import { Tile } from '../components/ui/Avatar';
import { StatusBadge } from '../components/ui/Badge';
import { DataTable } from '../components/ui/DataTable';
import type { Column } from '../components/ui/DataTable';
import { Notice } from '../components/ui/Details';
import { Count, Toolbar } from '../components/ui/Page';
import { Pagination } from '../components/ui/Pagination';
import { Segmented } from '../components/ui/Segmented';
import { StatStrip } from '../components/ui/StatStrip';
import { Profit } from '../components/VehicleDrawer';
import type { Vehicle } from '../data/mockData';
import { carAction, HOLDING_PER_DAY, profitSummary, stockMoney } from '../data/profit';
import type { CarAction, StockRow } from '../data/profit';
import { compactMoney, money } from '../lib/format';
import { useUrlPage, useUrlState } from '../lib/history';

const PAGE_SIZE = 20;
const actions = Object.keys(carAction) as CarAction[];

const columns: Column<StockRow>[] = [
  {
    header: 'Vehicle',
    cell: ({ car }) => (
      <span className="flex items-center gap-3">
        <Tile icon={CarFront} />
        <span>
          <span className="block font-medium text-ink">{car.year} {car.make} {car.model}</span>
          <span className="block text-xs text-ink-3">{car.trim} · {car.color}</span>
        </span>
      </span>
    ),
  },
  { header: 'On the lot', align: 'right', cell: r => `${r.car.daysOnLot}d` },
  { header: 'Cost', from: 'md', align: 'right', cell: r => money(r.car.cost) },
  { header: 'Price', align: 'right', cell: r => money(r.car.price) },
  { header: 'Waiting', from: 'lg', align: 'right', cell: r => money(-r.holding) },
  { header: 'Market value', from: 'xl', align: 'right', cell: r => money(r.car.marketValue) },
  { header: 'Profit today', align: 'right', cell: r => <Profit value={r.profit} /> },
  { header: 'What to do', cell: r => <StatusBadge status={carAction[r.action]} /> },
];

/** What each car for sale really leaves, the worst ones first. */
export function InventoryProfit({ onSelect }: { onSelect: (vehicle: Vehicle) => void }) {
  const [action, setAction] = useUrlState<CarAction | 'all'>('action', 'all', ['all', ...actions]);
  const [asked, setPage] = useUrlPage();
  const rows = stockMoney.filter(r => action === 'all' || r.action === action);
  // A typed address may ask for a page past the end.
  const page = Math.min(asked, Math.max(1, Math.ceil(rows.length / PAGE_SIZE)));

  return (
    <>
      <StatStrip stats={[
        { label: 'Paid for the stock', icon: Wallet, value: profitSummary.invested, format: compactMoney, hint: `${stockMoney.length} cars for sale` },
        { label: 'Cars to move', icon: CarFront, value: profitSummary.toMove, hint: `${profitSummary.losing} no longer earn` },
        { label: 'Cost of waiting', icon: Hourglass, value: profitSummary.weeklyWait, format: money, hint: 'per week, for those cars' },
        { label: 'Profit per car sold', icon: CircleDollarSign, value: profitSummary.perSoldCar, format: money, hint: 'after the days on the lot' },
      ]} />
      <Toolbar end={<Count value={rows.length} one="car" />}>
        <Segmented label="What to do" value={action} onChange={a => { setAction(a); setPage(1); }}
          options={[{ value: 'all', label: 'All', count: stockMoney.length }, ...actions.map(a => ({ value: a, label: carAction[a].label, count: stockMoney.filter(r => r.action === a).length }))]} />
      </Toolbar>
      <DataTable columns={columns} rows={rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)} rowKey={r => r.car.id} onRowClick={r => onSelect(r.car)} mobileRow={r => (
        <span className="flex items-center gap-3">
          <span className="min-w-0 flex-1">
            <span className="block font-medium">{r.car.year} {r.car.make} {r.car.model}</span>
            <span className="block text-xs text-ink-3">{r.car.daysOnLot} days · {money(r.car.price)}</span>
          </span>
          <span className="flex flex-col items-end gap-1"><Profit value={r.profit} /><StatusBadge status={carAction[r.action]} /></span>
        </span>
      )} />
      <Pagination page={page} pageSize={PAGE_SIZE} total={rows.length} onChange={setPage} />
      <Notice>Sample data: what each car cost and its market value are not real yet. They come from CDK and Cox MMR. Keeping a car is counted at {money(HOLDING_PER_DAY)} a day.</Notice>
    </>
  );
}
