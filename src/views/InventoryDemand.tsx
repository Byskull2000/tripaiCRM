import { useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence } from 'motion/react';
import { CarFront, ShoppingCart } from 'lucide-react';
import { LeadHealth } from '../components/LeadCells';
import { Avatar, Tile } from '../components/ui/Avatar';
import { Badge, StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import type { Column } from '../components/ui/DataTable';
import { FigureRow, Notice, SectionLabel } from '../components/ui/Details';
import { Drawer } from '../components/ui/Overlay';
import { StatStrip } from '../components/ui/StatStrip';
import { demoToast } from '../components/ui/toast';
import { Profit } from '../components/VehicleDrawer';
import { belowMarket, demand, demandAdvice, listings, listingsFor, TOO_MANY_PER_CUSTOMER, withAdvice } from '../data/demand';
import type { DemandAdvice, Listing, ModelDemand } from '../data/demand';
import { AGING_DAYS } from '../data/insights';
import { carMoney } from '../data/profit';
import { counted, money } from '../lib/format';
import { useUrlState } from '../lib/history';

const advices = Object.keys(demandAdvice) as DemandAdvice[];
const agingOf = (d: ModelDemand) => d.available.filter(v => v.daysOnLot > AGING_DAYS).length;
const bestListings = [...listings].sort((a, b) => belowMarket(b) - belowMarket(a)).slice(0, 3);

const reason: Record<DemandAdvice, (d: ModelDemand) => string> = {
  buy: () => 'There are at least as many customers as cars. Buy before they go somewhere else.',
  offer: d => `Customers ask for it, and ${agingOf(d)} of yours ${agingOf(d) === 1 ? 'has' : 'have'} been here over ${AGING_DAYS} days. Offer what you have before you buy more.`,
  enough: () => 'There are enough cars for the customers who ask.',
  stop: () => `There are ${TOO_MANY_PER_CUSTOMER} or more cars for each customer. Do not buy more for now.`,
};

const columns: Column<ModelDemand>[] = [
  { header: 'Model', cell: d => <span className="font-medium text-ink">{d.model}</span> },
  { header: 'Customers', align: 'right', cell: d => <span className="font-medium text-ink">{d.customers.length}</span> },
  { header: 'For sale', align: 'right', cell: d => d.available.length },
  { header: `Over ${AGING_DAYS} days`, from: 'md', align: 'right', cell: d => agingOf(d) || '–' },
  { header: 'Usual price', from: 'md', align: 'right', cell: d => money(d.usualPrice) },
  { header: 'What to do', cell: d => <StatusBadge status={demandAdvice[d.advice]} /> },
];

function BelowMarket({ listing }: { listing: Listing }) {
  const saving = belowMarket(listing);
  return <Badge tone={saving > 0 ? 'good' : 'neutral'}>{money(Math.abs(saving))} {saving > 0 ? 'below' : 'above'} market</Badge>;
}

function List({ title, children }: { title: string; children: ReactNode }) {
  return <div><SectionLabel>{title}</SectionLabel><ul className="divide-y divide-line rounded-xl border border-line [&>li]:flex [&>li]:items-center [&>li]:gap-3 [&>li]:px-3.5 [&>li]:py-2.5">{children}</ul></div>;
}

function ModelDrawer({ demand: d, onClose }: { demand: ModelDemand; onClose: () => void }) {
  const offers = listingsFor(d.model);
  const customers = counted(d.customers.length, 'customer');
  return (
    <Drawer title={d.model} subtitle={`Usually sells for ${money(d.usualPrice)}`} media={<Tile icon={CarFront} size="lg" />} onClose={onClose}
      footer={d.advice === 'buy' ? <Button variant="primary" icon={ShoppingCart} onClick={() => demoToast(`Ask the buying team for a ${d.model}`)}>Send to the buying team</Button>
        : d.advice === 'offer' ? <Button variant="primary" onClick={() => demoToast(`Message to ${customers}`)}>Write to {customers}</Button> : undefined}>
      <FigureRow items={[{ label: 'Customers', value: d.customers.length }, { label: 'For sale', value: d.available.length }, { label: `Over ${AGING_DAYS} days`, value: agingOf(d) }]} />
      <Notice tone={demandAdvice[d.advice].tone} title={demandAdvice[d.advice].label}>{reason[d.advice](d)}</Notice>
      {offers.length > 0 && (
        <List title="For sale elsewhere">
          {offers.map(l => (
            <li key={l.id}>
              <span className="min-w-0 flex-1"><span className="block font-medium">{money(l.price)}</span><span className="block text-xs text-ink-3">{l.source}, {l.city} · {l.mileage.toLocaleString('en-US')} mi</span></span>
              <BelowMarket listing={l} />
            </li>
          ))}
        </List>
      )}
      {d.customers.length > 0 && (
        <List title="Who asks for it">
          {d.customers.map(l => (
            <li key={l.id}>
              <Avatar name={l.customerName} />
              <span className="min-w-0 flex-1"><span className="block font-medium">{l.customerName}</span><span className="block text-xs text-ink-3">Budget {money(l.budget)}</span></span>
              <LeadHealth lead={l} />
            </li>
          ))}
        </List>
      )}
      {d.available.length > 0 && (
        <List title="On your lot">
          {d.available.map(v => (
            <li key={v.id}>
              <span className="min-w-0 flex-1"><span className="block font-medium">{v.trim}, {v.color.toLowerCase()}</span><span className="block text-xs text-ink-3">{v.daysOnLot} days · {money(v.price)}</span></span>
              <span className="text-right text-xs text-ink-3">Profit <Profit value={carMoney(v).profit} /></span>
            </li>
          ))}
        </List>
      )}
    </Drawer>
  );
}

/** What customers ask for against what is for sale, model by model. */
export function InventoryDemand() {
  const [advice, setAdvice] = useUrlState<DemandAdvice | 'all'>('advice', 'all', ['all', ...advices]);
  const [selected, setSelected] = useState<ModelDemand | null>(null);
  const rows = demand.filter(d => advice === 'all' || d.advice === advice);

  return (
    <>
      <StatStrip stats={advices.map(a => ({
        label: demandAdvice[a].label, tone: demandAdvice[a].tone, icon: demandAdvice[a].icon, value: withAdvice(a).length, hint: 'models',
        selected: advice === a, onClick: () => setAdvice(advice === a ? 'all' : a),
      }))} />
      {bestListings.length > 0 && (
        <Card>
          <CardHeader icon={ShoppingCart} title="Best cars to buy now" subtitle="Models your customers ask for, the furthest below their market value first" />
          <ul className="grid gap-3 md:grid-cols-3">
            {bestListings.map(l => (
              <li key={l.id} className="flex flex-col gap-1 rounded-xl border border-line p-3.5">
                <span className="font-medium">{l.model}</span>
                <span className="text-xs text-ink-3">{l.source}, {l.city} · {l.mileage.toLocaleString('en-US')} mi</span>
                <span className="mt-2 flex flex-wrap items-center justify-between gap-2"><span className="text-lg font-semibold">{money(l.price)}</span><BelowMarket listing={l} /></span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <DataTable columns={columns} rows={rows} rowKey={d => d.model} onRowClick={setSelected} mobileRow={d => (
        <span className="flex items-center gap-3">
          <span className="min-w-0 flex-1">
            <span className="block font-medium">{d.model}</span>
            <span className="block text-xs text-ink-3">{counted(d.customers.length, 'customer')} · {d.available.length} for sale</span>
          </span>
          <StatusBadge status={demandAdvice[d.advice]} />
        </span>
      )} />
      <Notice>Sample data: the cars for sale elsewhere are examples until MEI Acquisition is connected.</Notice>
      <AnimatePresence>{selected && <ModelDrawer key={selected.model} demand={selected} onClose={() => setSelected(null)} />}</AnimatePresence>
    </>
  );
}
