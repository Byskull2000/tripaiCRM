import { CarFront, CircleCheck, Hourglass } from 'lucide-react';
import { Tile } from './ui/Avatar';
import { Badge, StatusBadge, Tag } from './ui/Badge';
import { Button } from './ui/Button';
import { DetailList, FigureRow, Notice, SectionLabel } from './ui/Details';
import { Drawer } from './ui/Overlay';
import { demoToast } from './ui/toast';
import type { Vehicle } from '../data/mockData';
import { AUCTION_FEE, carMoney, DAYS_TO_SELL_AFTER_CUT, HOLDING_PER_DAY } from '../data/profit';
import type { CarAction } from '../data/profit';
import { cn } from '../lib/cn';
import { money } from '../lib/format';
import { vehicleStatus } from '../lib/status';

/** Amount that turns red when it is zero or less. */
export function Profit({ value }: { value: number }) {
  return <span className={cn('font-medium tabular-nums', value > 0 ? 'text-ink' : 'text-bad-ink')}>{money(value)}</span>;
}

/** Everything about one car. For the ones on sale, also what it leaves and what to do with it. */
export function VehicleDrawer({ vehicle: v, onClose }: { vehicle: Vehicle; onClose: () => void }) {
  const name = `${v.year} ${v.make} ${v.model}`;
  const forSale = v.status === 'available';
  const m = carMoney(v);
  const options: { action: CarAction; label: string; hint: string; value: number }[] = [
    { action: 'lower', label: `Lower to ${money(m.loweredPrice)}`, hint: `Counts ${DAYS_TO_SELL_AFTER_CUT} more days on the lot`, value: m.profitIfLowered },
    { action: 'auction', label: 'Send to auction', hint: `At its market value of ${money(v.marketValue)}, less ${money(AUCTION_FEE)} in fees`, value: m.profitAtAuction },
  ];
  const move = forSale && m.action !== 'keep';

  return (
    <Drawer title={name} subtitle={`${v.trim} · ${v.color}`} media={<Tile icon={CarFront} size="lg" />} onClose={onClose}
      footer={move ? options.toSorted((a, b) => Number(b.action === m.action) - Number(a.action === m.action)).map(o => (
        <Button key={o.action} variant={o.action === m.action ? 'primary' : 'secondary'} onClick={() => demoToast(`${o.label}: ${name}`)}>{o.label}</Button>
      )) : undefined}>
      <FigureRow items={[
        { label: 'Price', value: money(v.price) },
        { label: 'On the lot', value: `${v.daysOnLot} days` },
        forSale ? { label: 'Profit today', value: <Profit value={m.profit} /> } : { label: 'MSRP', value: money(v.msrp) },
      ]} />

      {forSale && (m.action === 'keep'
        ? <Notice tone="good" icon={CircleCheck} title="Keep it">It still leaves {money(m.profit)} if it sells today.</Notice>
        : <Notice tone="bad" icon={Hourglass} title={m.profit > 0 ? 'Time to move it' : 'It no longer earns money'}>Each week it waits costs {money(HOLDING_PER_DAY * 7)}.</Notice>)}

      {move && (
        <div>
          <SectionLabel>What would be left</SectionLabel>
          <ul className="divide-y divide-line rounded-xl border border-line">
            {options.map(o => (
              <li key={o.action} className="flex items-center gap-3 px-3.5 py-2.5">
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 font-medium">{o.label}{o.action === m.action && <Badge tone="accent">Better option</Badge>}</span>
                  <span className="block text-xs text-ink-3">{o.hint}</span>
                </span>
                <Profit value={o.value} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {forSale && (
        <div>
          <SectionLabel>Where the money goes</SectionLabel>
          <DetailList items={[
            { label: 'Price', value: money(v.price) },
            { label: 'What it cost', value: money(-v.cost) },
            { label: `${v.daysOnLot} days at ${money(HOLDING_PER_DAY)}`, value: money(-m.holding) },
            { label: 'Profit if it sells today', value: <Profit value={m.profit} /> },
          ]} />
        </div>
      )}

      <div>
        <SectionLabel>Details</SectionLabel>
        <DetailList items={[
          { label: 'Status', value: <StatusBadge status={vehicleStatus[v.status]} /> },
          { label: 'MSRP', value: money(v.msrp) },
          { label: 'Category', value: v.category },
          { label: 'Mileage', value: `${v.mileage.toLocaleString('en-US')} mi` },
          { label: 'Fuel', value: v.fuelType },
          { label: 'Transmission', value: v.transmission },
          { label: 'VIN', value: <span className="font-mono text-xs">{v.vin}</span> },
        ]} />
      </div>
      <div>
        <SectionLabel>Features</SectionLabel>
        <div className="flex flex-wrap gap-1.5">{v.features.map(f => <Tag key={f}>{f}</Tag>)}</div>
      </div>
    </Drawer>
  );
}
