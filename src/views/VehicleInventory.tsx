import { useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { CarFront, CircleDot, Hourglass, LayoutGrid, Rows3, SearchX, Shapes } from 'lucide-react';
import { Tile } from '../components/ui/Avatar';
import { StatusBadge, Tag } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardButton } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import type { Column } from '../components/ui/DataTable';
import { DetailList, EmptyState, FigureRow, Notice, SectionLabel } from '../components/ui/Details';
import { FilterSelect, SearchInput } from '../components/ui/Field';
import { Drawer } from '../components/ui/Overlay';
import { Count, Page, Toolbar } from '../components/ui/Page';
import { Pagination } from '../components/ui/Pagination';
import { Segmented } from '../components/ui/Segmented';
import { StatStrip } from '../components/ui/StatStrip';
import { AGING_DAYS, agingVehicles } from '../data/insights';
import { vehicles } from '../data/mockData';
import type { Vehicle } from '../data/mockData';
import { cn } from '../lib/cn';
import { compactMoney, money } from '../lib/format';
import { vehicleStatus } from '../lib/status';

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

export function VehicleInventory({ initialSearch = '' }: { initialSearch?: string }) {
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState<Vehicle['status'] | 'all'>('all');
  const [aging, setAging] = useState<'all' | 'aging'>('all');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Vehicle | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicles.filter(v =>
      (!q || `${v.year} ${v.make} ${v.model} ${v.color} ${v.vin}`.toLowerCase().includes(q))
      && (category === 'all' || v.category === category)
      && (status === 'all' || v.status === status)
      && (aging === 'all' || isAging(v)));
  }, [search, category, status, aging]);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const filter = <T,>(set: (value: T) => void) => (value: T) => { set(value); setPage(1); };
  const clear = () => { setSearch(''); setCategory('all'); setStatus('all'); setAging('all'); setPage(1); };

  return (
    <Page title="Inventory" description={`${agingVehicles.length} available vehicles have been on the lot over ${AGING_DAYS} days. That is ${compactMoney(agingValue)} standing still.`}>
      <StatStrip stats={[
        { label: 'Total', value: vehicles.length, icon: CarFront, onClick: () => filter(setStatus)('all') },
        ...statuses.map(s => ({
          label: vehicleStatus[s].label, tone: vehicleStatus[s].tone, value: countOf(s),
          selected: status === s, onClick: () => filter(setStatus)(status === s ? 'all' : s),
        })),
      ]} />

      <Toolbar end={<Count value={filtered.length} one="vehicle" />}>
        <Segmented label="View" value={view} onChange={setView} options={[{ value: 'grid', label: 'Grid', icon: LayoutGrid }, { value: 'list', label: 'List', icon: Rows3 }]} />
        <SearchInput value={search} onChange={filter(setSearch)} placeholder="Make, model, color or VIN" className="w-60 max-md:w-full" />
        <FilterSelect label="Category" icon={Shapes} value={category} onChange={filter(setCategory)} options={categories.map(c => ({ value: c, label: c === 'all' ? 'All' : c }))} />
        <FilterSelect label="Status" icon={CircleDot} value={status} onChange={filter(setStatus)} options={[{ value: 'all', label: 'All' }, ...statuses.map(s => ({ value: s, label: vehicleStatus[s].label }))]} />
        <FilterSelect label="Time on lot" icon={Hourglass} value={aging} onChange={filter(setAging)} options={[{ value: 'all', label: 'Any' }, { value: 'aging', label: `Over ${AGING_DAYS} days` }]} />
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
                <CardButton onClick={() => setSelected(v)} className="block font-medium">{v.year} {v.make} {v.model}</CardButton>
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
        <DataTable columns={columns} rows={paged} rowKey={v => v.id} onRowClick={setSelected} mobileRow={v => (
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

      <AnimatePresence>
        {selected && (
          <Drawer key={selected.id} title={`${selected.year} ${selected.make} ${selected.model}`} subtitle={`${selected.trim} · ${selected.color}`}
            media={<Tile icon={CarFront} size="lg" />} onClose={() => setSelected(null)}>
            <FigureRow items={[
              { label: 'Price', value: money(selected.price) },
              { label: 'MSRP', value: money(selected.msrp) },
              { label: 'On the lot', value: `${selected.daysOnLot} days` },
            ]} />
            {isAging(selected) && (
              <Notice tone="bad" icon={Hourglass} title="Needs a price review">It has been available for more than {AGING_DAYS} days.</Notice>
            )}
            <div>
              <SectionLabel>Details</SectionLabel>
              <DetailList items={[
                { label: 'Status', value: <StatusBadge status={vehicleStatus[selected.status]} /> },
                { label: 'Category', value: selected.category },
                { label: 'Mileage', value: `${selected.mileage.toLocaleString('en-US')} mi` },
                { label: 'Fuel', value: selected.fuelType },
                { label: 'Transmission', value: selected.transmission },
                { label: 'VIN', value: <span className="font-mono text-xs">{selected.vin}</span> },
              ]} />
            </div>
            <div>
              <SectionLabel>Features</SectionLabel>
              <div className="flex flex-wrap gap-1.5">{selected.features.map(f => <Tag key={f}>{f}</Tag>)}</div>
            </div>
          </Drawer>
        )}
      </AnimatePresence>
    </Page>
  );
}
