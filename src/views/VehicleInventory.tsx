import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence } from 'motion/react';
import { CarFront, CircleDollarSign, CircleDot, Hourglass, LayoutGrid, Rows3, SearchX, Shapes, ShoppingCart } from 'lucide-react';
import { VehicleDrawer } from '../components/VehicleDrawer';
import { Tile } from '../components/ui/Avatar';
import { StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardButton } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import type { Column } from '../components/ui/DataTable';
import { EmptyState } from '../components/ui/Details';
import { Filters } from '../components/ui/Filters';
import { FilterSelect, SearchInput } from '../components/ui/Field';
import { Count, Page, SummaryLink, Toolbar } from '../components/ui/Page';
import { Pagination } from '../components/ui/Pagination';
import { Segmented } from '../components/ui/Segmented';
import { StatStrip } from '../components/ui/StatStrip';
import { withAdvice } from '../data/demand';
import { AGING_DAYS, agingVehicles, byTimeForSale } from '../data/insights';
import { vehicles } from '../data/mockData';
import type { Vehicle } from '../data/mockData';
import { profitSummary } from '../data/profit';
import { cn } from '../lib/cn';
import { compactMoney, counted, money } from '../lib/format';
import { vehicleStatus } from '../lib/status';
import { InventoryDemand } from './InventoryDemand';
import { InventoryProfit } from './InventoryProfit';
import { useUrlPage, useUrlState } from '../lib/history';

const PAGE_SIZE = 24;
const statuses = Object.keys(vehicleStatus) as Vehicle['status'][];
const categories = ['all', ...new Set(vehicles.map(v => v.category))];
const countOf = (s: Vehicle['status']) => vehicles.filter(v => v.status === s).length;
const agingValue = agingVehicles.reduce((s, v) => s + v.price, 0);
const isAging = (v: Vehicle) => v.status === 'available' && v.daysOnLot > AGING_DAYS;

function DaysOnLot({ vehicle }: { vehicle: Vehicle }) {
  return <span className={cn('tabular-nums', isAging(vehicle) ? 'font-medium text-bad-ink' : 'text-ink-3')}>{vehicle.daysOnLot}d on lot</span>;
}

const columns: Column<Vehicle>[] = [
  {
    header: 'Vehicle',
    cell: v => (
      <span className="flex items-center gap-3">
        <Tile icon={CarFront} />
        <span>
          <span className="block font-medium text-ink">{v.year} {v.make} {v.model}</span>
          <span className="block text-xs text-ink-3">{v.trim} · {v.color}</span>
        </span>
      </span>
    ),
  },
  { header: 'VIN', from: 'lg', cell: v => <span className="font-mono text-xs">{v.vin}</span> },
  { header: 'Category', from: 'md', cell: v => v.category },
  { header: 'Fuel', from: 'md', cell: v => v.fuelType },
  { header: 'Status', cell: v => <StatusBadge status={vehicleStatus[v.status]} /> },
  { header: 'Mileage', from: 'md', align: 'right', cell: v => v.mileage.toLocaleString('en-US') },
  { header: 'Time', align: 'right', cell: v => <DaysOnLot vehicle={v} /> },
  { header: 'Price', align: 'right', cell: v => <span className="font-medium text-ink">{money(v.price)}</span> },
];

function StockTab({ initialSearch, onSelect }: { initialSearch: string; onSelect: (vehicle: Vehicle) => void }) {
  const [search, setSearch] = useUrlState<string>('q', initialSearch);
  const [category, setCategory] = useUrlState<string>('category', 'all', categories);
  const [status, setStatus] = useUrlState<Vehicle['status'] | 'all'>('status', 'all', ['all', ...statuses]);
  const [aging, setAging] = useUrlState<'all' | 'aging'>('aging', 'all', ['all', 'aging']);
  const [view, setView] = useUrlState<'grid' | 'list'>('view', 'grid', ['grid', 'list']);
  const [asked, setPage] = useUrlPage();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicles.filter(v =>
      (!q || `${v.year} ${v.make} ${v.model} ${v.color} ${v.vin}`.toLowerCase().includes(q))
      && (category === 'all' || v.category === category)
      && (status === 'all' || v.status === status)
      && (aging === 'all' || isAging(v)))
      .sort(byTimeForSale);
  }, [search, category, status, aging]);
  // A typed address may ask for a page past the end.
  const page = Math.min(asked, Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const filter = <T,>(set: (value: T) => void) => (value: T) => { set(value); setPage(1); };
  const clear = () => { setSearch(''); setCategory('all'); setStatus('all'); setAging('all'); setPage(1); };

  return (
    <>
      <StatStrip stats={[
        { label: 'Total', value: vehicles.length, icon: CarFront, onClick: () => filter(setStatus)('all') },
        ...statuses.map(s => ({
          label: vehicleStatus[s].label, tone: vehicleStatus[s].tone, icon: vehicleStatus[s].icon, value: countOf(s),
          selected: status === s, onClick: () => filter(setStatus)(status === s ? 'all' : s),
        })),
      ]} />

      <Toolbar end={<Count value={filtered.length} one="vehicle" />}>
        <Segmented label="View" className="max-md:min-w-40 max-md:flex-1" value={view} onChange={setView} options={[{ value: 'grid', label: 'Grid', icon: LayoutGrid }, { value: 'list', label: 'List', icon: Rows3 }]} />
        <SearchInput value={search} onChange={filter(setSearch)} placeholder="Make, model, color or VIN" className="w-60 max-md:-order-1 max-md:w-auto max-md:grow max-md:basis-[calc(100%-9rem)]" />
        <Filters className="max-md:-order-1" results={`${filtered.length} ${filtered.length === 1 ? 'vehicle' : 'vehicles'}`}
          active={[category, status, aging].filter(v => v !== 'all').length}
          onClear={() => { setCategory('all'); setStatus('all'); setAging('all'); setPage(1); }}>
          <FilterSelect label="Category" icon={Shapes} value={category} onChange={filter(setCategory)} options={categories.map(c => ({ value: c, label: c === 'all' ? 'All' : c }))} />
          <FilterSelect label="Status" icon={CircleDot} value={status} onChange={filter(setStatus)} options={[{ value: 'all', label: 'All' }, ...statuses.map(s => ({ value: s, label: vehicleStatus[s].label }))]} />
          <FilterSelect label="Time on lot" icon={Hourglass} value={aging} onChange={filter(setAging)} options={[{ value: 'all', label: 'Any' }, { value: 'aging', label: `Over ${AGING_DAYS} days` }]} />
        </Filters>
      </Toolbar>

      {filtered.length === 0 && <EmptyState icon={SearchX} title="No vehicles match" hint="Try another search or remove a filter." action={<Button onClick={clear}>Clear filters</Button>} />}

      {view === 'grid' && filtered.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4">
          {paged.map(v => (
            <Card key={v.id} interactive flush className="overflow-hidden">
              <div className="flex h-28 items-center justify-center bg-panel">
                <CarFront className="size-10 text-line-strong" strokeWidth={1.3} />
                <span className="absolute top-3 right-3"><StatusBadge status={vehicleStatus[v.status]} /></span>
              </div>
              <div className="p-4">
                <CardButton onClick={() => onSelect(v)} className="block font-medium">{v.year} {v.make} {v.model}</CardButton>
                <div className="text-xs text-ink-3">{v.trim} · {v.color}</div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="text-lg font-semibold">{money(v.price)}</span>
                  <span className="text-xs"><DaysOnLot vehicle={v} /></span>
                </div>
                <div className="mt-3 flex items-center gap-1.5 border-t border-line pt-3 text-xs text-ink-3">
                  {v.category} · {v.fuelType} · {v.mileage.toLocaleString('en-US')} mi
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {view === 'list' && filtered.length > 0 && (
        <DataTable columns={columns} rows={paged} rowKey={v => v.id} onRowClick={onSelect} mobileRow={v => (
          <span className="flex items-center gap-3">
            <Tile icon={CarFront} />
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{v.year} {v.make} {v.model}</span>
              <span className="block text-xs text-ink-3">{money(v.price)} · <DaysOnLot vehicle={v} /></span>
            </span>
            <StatusBadge status={vehicleStatus[v.status]} />
          </span>
        )} />
      )}

      <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />
    </>
  );
}

type Tab = 'stock' | 'profit' | 'demand';
const isTab = (text: string): text is Tab => text === 'stock' || text === 'profit' || text === 'demand';

const buyCount = withAdvice('buy').length;
const description: Record<Tab, ReactNode> = {
  stock: <><SummaryLink to={{ view: 'inventory', query: { status: 'available', aging: 'aging' } }}>{agingVehicles.length} available vehicles have been on the lot over {AGING_DAYS} days</SummaryLink>. That is {compactMoney(agingValue)} standing still.</>,
  profit: `${profitSummary.toMove} cars should move now. Every week they wait costs ${money(profitSummary.weeklyWait)}.`,
  demand: <>Customers ask for <SummaryLink to={{ view: 'inventory', param: 'demand', query: { advice: 'buy' } }}>{counted(buyCount, 'model')} you should buy</SummaryLink>. There are too many cars of <SummaryLink to={{ view: 'inventory', param: 'demand', query: { advice: 'stop' } }}>{counted(withAdvice('stop').length, 'other')}</SummaryLink>.</>,
};

/** `initial` is the tab to open, or the text for the search box. */
export function VehicleInventory({ initial = '', onSection }: { initial?: string; onSection: (tab: Tab) => void }) {
  const tab: Tab = isTab(initial) ? initial : 'stock';
  const [selected, setSelected] = useState<Vehicle | null>(null);

  return (
    <Page title="Inventory" description={description[tab]}>
      <Segmented label="Section" value={tab} onChange={onSection} className="self-start" options={[
        { value: 'stock', label: 'Stock', icon: CarFront },
        { value: 'profit', label: 'Profit', icon: CircleDollarSign },
        { value: 'demand', label: 'What to buy', icon: ShoppingCart },
      ]} />
      {tab === 'stock' && <StockTab initialSearch={isTab(initial) ? '' : initial} onSelect={setSelected} />}
      {tab === 'profit' && <InventoryProfit onSelect={setSelected} />}
      {tab === 'demand' && <InventoryDemand />}
      <AnimatePresence>{selected && <VehicleDrawer key={selected.id} vehicle={selected} onClose={() => setSelected(null)} />}</AnimatePresence>
    </Page>
  );
}
