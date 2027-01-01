import { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Mail, Phone, SearchX } from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { StatusBadge } from '../components/ui/Badge';
import { Button, IconButton } from '../components/ui/Button';
import { Card, CardButton } from '../components/ui/Card';
import { DetailList, EmptyState, FigureRow, SectionLabel } from '../components/ui/Details';
import { SearchInput } from '../components/ui/Field';
import { Meter } from '../components/ui/Meter';
import { Drawer } from '../components/ui/Overlay';
import { Count, Page, SummaryLink, Toolbar } from '../components/ui/Page';
import { FilterTabs } from '../components/ui/FilterTabs';
import { demoToast } from '../components/ui/toast';
import { salespeople } from '../data/mockData';
import type { Salesperson } from '../data/mockData';
import { compactMoney, money } from '../lib/format';
import { personStatus } from '../lib/status';
import { useUrlState } from '../lib/history';

const statuses = Object.keys(personStatus) as Salesperson['status'][];
const countOf = (s: Salesperson['status']) => salespeople.filter(p => p.status === s).length;
const bestUnits = Math.max(1, ...salespeople.map(s => s.salesMTD));

export function SalespersonDashboard({ initialSearch = '' }: { initialSearch?: string }) {
  const [search, setSearch] = useUrlState<string>('q', initialSearch);
  const [status, setStatus] = useUrlState<Salesperson['status'] | 'all'>('status', 'all', ['all', ...statuses]);
  const [selected, setSelected] = useState<Salesperson | null>(null);

  const q = search.trim().toLowerCase();
  const filtered = salespeople.filter(p => (status === 'all' || p.status === status) && `${p.name} ${p.region}`.toLowerCase().includes(q));

  return (
    <Page title="Salespeople" description={<><SummaryLink to={{ view: 'salesperson', query: { status: 'active' } }}>{countOf('active')} of {salespeople.length} are free</SummaryLink> to take a customer right now.</>}>
      <Toolbar endOnDesktop end={<Count value={filtered.length} one="person" many="people" />}>
        <FilterTabs shown={filtered.length} className="max-md:order-1 max-md:grow-0!" label="Status" value={status} onChange={setStatus}
          options={[{ value: 'all', label: 'All', count: salespeople.length }, ...statuses.map(s => ({ value: s, label: personStatus[s].label, count: countOf(s) }))]} />
        <SearchInput value={search} onChange={setSearch} placeholder="Name or region" className="w-56 max-md:flex-1" />
      </Toolbar>

      {filtered.length === 0 && <EmptyState icon={SearchX} title="Nobody matches" hint="Try another name, region or status." action={<Button onClick={() => { setSearch(''); setStatus('all'); }}>Clear filters</Button>} />}

      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
        {filtered.map(p => (
          <Card key={p.id} interactive className="p-4!">
            <div className="flex items-start gap-3">
              <Avatar name={p.name} size="lg" status={personStatus[p.status]} />
              <div className="min-w-0 flex-1">
                <CardButton onClick={() => setSelected(p)} className="block font-medium">{p.name}</CardButton>
                <div className="text-xs text-ink-3">{p.region} · {personStatus[p.status].label}</div>
              </div>
              <span className="text-xs text-ink-3 tabular-nums">#{p.rank}</span>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-xs text-ink-3">Sold this month</span>
              <span className="text-lg font-semibold">{p.salesMTD}</span>
            </div>
            <Meter value={(p.salesMTD / bestUnits) * 100} className="mt-1" />
            <div className="mt-3 flex items-center justify-between border-t border-line pt-2 text-xs text-ink-3">
              <span>{p.conversionRate}% conversion · {p.leadsAssigned} leads</span>
              <span className="relative z-10 -mr-2 flex">
                <IconButton icon={Phone} label={`Call ${p.name}`} onClick={() => demoToast(`Calling ${p.name}`)} />
                <IconButton icon={Mail} label={`Email ${p.name}`} onClick={() => demoToast(`Emailing ${p.name}`)} />
              </span>
            </div>
          </Card>
        ))}
      </div>

      <AnimatePresence>
        {selected && (
          <Drawer key={selected.id} title={selected.name} subtitle={`${selected.region} · Rank ${selected.rank} of ${salespeople.length}`} onClose={() => setSelected(null)}
            media={<Avatar name={selected.name} size="lg" status={personStatus[selected.status]} />}
            footer={<>
              <Button variant="primary" icon={Phone} onClick={() => demoToast(`Calling ${selected.name}`)}>Call</Button>
              <Button icon={Mail} onClick={() => demoToast(`Emailing ${selected.name}`)}>Email</Button>
            </>}>
            <FigureRow items={[
              { label: 'Sold this month', value: selected.salesMTD },
              { label: 'Conversion', value: `${selected.conversionRate}%` },
              { label: 'Average deal', value: compactMoney(selected.avgDealValue) },
            ]} />
            <div>
              <SectionLabel>Details</SectionLabel>
              <DetailList items={[
                { label: 'Status', value: <StatusBadge status={personStatus[selected.status]} /> },
                { label: 'Sold this year', value: `${selected.salesYTD} vehicles` },
                { label: 'Revenue this month', value: money(selected.salesMTD * selected.avgDealValue) },
                { label: 'Leads assigned', value: selected.leadsAssigned },
                { label: 'Email', value: selected.email },
                { label: 'Phone', value: selected.phone },
              ]} />
            </div>
          </Drawer>
        )}
      </AnimatePresence>
    </Page>
  );
}
