import { createElement, useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Columns3, HeartPulse, ListFilter, Mail, Megaphone, MessageSquare, Phone, Plus, Rows3, SearchX } from 'lucide-react';
import { LeadDrawer } from '../components/LeadDrawer';
import { LeadHealth, LeadRow, LeadSource } from '../components/LeadCells';
import { leadColumns } from '../components/leadColumns';
import { Button, IconButton } from '../components/ui/Button';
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
import { demoToast } from '../components/ui/toast';
import { atRisk, healthMeta, isOpen, leadHealth, openLeads, pipelineValue, byUrgency } from '../data/insights';
import type { Health } from '../data/insights';
import { leads } from '../data/mockData';
import type { Lead } from '../data/mockData';
import { compactMoney } from '../lib/format';
import { cn } from '../lib/cn';
import { leadStages, leadStatus } from '../lib/status';
import { toneText } from '../lib/tone';
import { useUrlPage, useUrlState } from '../lib/history';

const PAGE_SIZE = 15;
/** Cards shown per board column before the "more" button. */
const COLUMN_LIMIT = 8;

const sources = ['all', ...new Set(leads.map(l => l.source))];

const contactColumn: Column<Lead> = {
  header: 'Contact',
  from: 'xl',
  actions: true,
  align: 'right',
  cell: lead => (
    <span className="inline-flex opacity-60 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
      {[{ label: 'Call', icon: Phone }, { label: 'Email', icon: Mail }, { label: 'SMS', icon: MessageSquare }].map(a => (
        <IconButton key={a.label} icon={a.icon} label={`${a.label} ${lead.customerName}`} onClick={() => demoToast(`${a.label} ${lead.customerName}`)} />
      ))}
    </span>
  ),
};

export function LeadsFollowups({ initialSearch = '' }: { initialSearch?: string }) {
  const [search, setSearch] = useUrlState<string>('q', initialSearch);
  const [stage, setStage] = useUrlState<Lead['status'] | 'all'>('stage', 'all', ['all', ...leadStages]);
  const [source, setSource] = useUrlState<string>('source', 'all', sources);
  const [health, setHealth] = useUrlState<Health | 'all'>('health', 'all', ['all', 'healthy', 'cooling', 'risk']);
  const [view, setView] = useUrlState<'table' | 'board'>('view', 'table', ['table', 'board']);
  const [asked, setPage] = useUrlPage();
  const [expanded, setExpanded] = useState<Lead['status'][]>([]);
  const [selected, setSelected] = useState<Lead | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter(l =>
      (!q || `${l.customerName} ${l.vehicleInterest} ${l.assignedTo}`.toLowerCase().includes(q))
      && (stage === 'all' || l.status === stage)
      && (source === 'all' || l.source === source)
      && (health === 'all' || (isOpen(l) && leadHealth(l) === health)))
      .sort(byUrgency);
  }, [search, stage, source, health]);
  // A typed address may ask for a page past the end.
  const page = Math.min(asked, Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));

  /** Every filter change goes back to the first page. */
  const filter = <T,>(set: (value: T) => void) => (value: T) => { set(value); setPage(1); };
  const clear = () => { setSearch(''); setStage('all'); setSource('all'); setHealth('all'); setPage(1); };

  return (
    <Page
      title="Leads"
      description={<>{openLeads.length} open leads worth {compactMoney(pipelineValue)}. <SummaryLink to={{ view: 'leads', query: { health: 'risk' } }}>{atRisk.count} are at risk</SummaryLink>.</>}
      actions={<Button variant="primary" icon={Plus} onClick={() => demoToast('Add lead')}>Add lead</Button>}
    >
      <StatStrip stats={leadStages.map(s => ({
        label: leadStatus[s].label,
        tone: leadStatus[s].tone,
        icon: leadStatus[s].icon,
        value: leads.filter(l => l.status === s).length,
        selected: stage === s,
        onClick: () => filter(setStage)(stage === s ? 'all' : s),
      }))} />

      <Toolbar end={<Count value={filtered.length} one="lead" />}>
        <Segmented label="View" className="max-md:min-w-40 max-md:flex-1" value={view} onChange={setView} options={[{ value: 'table', label: 'Table', icon: Rows3 }, { value: 'board', label: 'Board', icon: Columns3 }]} />
        <SearchInput value={search} onChange={filter(setSearch)} placeholder="Search leads" className="w-56 max-md:-order-1 max-md:w-auto max-md:grow max-md:basis-[calc(100%-9rem)]" />
        <Filters className="max-md:-order-1" results={`${filtered.length} ${filtered.length === 1 ? 'lead' : 'leads'}`}
          active={[health, stage, source].filter(v => v !== 'all').length}
          onClear={() => { setHealth('all'); setStage('all'); setSource('all'); setPage(1); }}>
          <FilterSelect label="Health" icon={HeartPulse} value={health} onChange={filter(setHealth)}
            options={[{ value: 'all', label: 'All' }, ...(Object.keys(healthMeta) as Health[]).map(h => ({ value: h, label: healthMeta[h].label }))]} />
          <FilterSelect label="Stage" icon={ListFilter} value={stage} onChange={filter(setStage)}
            options={[{ value: 'all', label: 'All' }, ...leadStages.map(s => ({ value: s, label: leadStatus[s].label }))]} />
          <FilterSelect label="Source" icon={Megaphone} value={source} onChange={filter(setSource)}
            options={sources.map(s => ({ value: s, label: s === 'all' ? 'All' : s }))} />
        </Filters>
      </Toolbar>

      {filtered.length === 0 && <EmptyState icon={SearchX} title="No leads match" hint="Try another name or remove a filter." action={<Button onClick={clear}>Clear filters</Button>} />}

      {filtered.length > 0 && view === 'table' && (
        <div className="space-y-4">
          <DataTable rows={filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)} rowKey={l => l.id} onRowClick={setSelected} mobileRow={l => <LeadRow lead={l} />}
            columns={[leadColumns.customer, leadColumns.source, leadColumns.owner, leadColumns.score, leadColumns.stage, leadColumns.health, leadColumns.budget, contactColumn]} />
          <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />
        </div>
      )}

      {filtered.length > 0 && view === 'board' && (
        <div className="-mx-6 flex snap-x scroll-px-6 gap-3 overflow-x-auto px-6 pb-3 max-md:-mx-4 max-md:scroll-px-4 max-md:px-4">
          {leadStages.map(s => {
            const rows = filtered.filter(l => l.status === s);
            const visible = expanded.includes(s) ? rows : rows.slice(0, COLUMN_LIMIT);
            return (
              <section key={s} aria-label={leadStatus[s].label} className="flex min-w-62 flex-1 snap-start flex-col rounded-card bg-panel p-2">
                <header className="flex items-center gap-2 px-2 pt-1 pb-2.5">
                  {createElement(leadStatus[s].icon!, { className: cn('size-4 shrink-0', toneText[leadStatus[s].tone]) })}
                  <h2 className="font-medium">{leadStatus[s].label}</h2>
                  <span className="rounded-md bg-white px-1.5 text-2xs text-ink-2 ring-1 ring-line">{rows.length}</span>
                  <span className="ml-auto text-xs text-ink-3">{compactMoney(rows.reduce((sum, l) => sum + l.budget, 0))}</span>
                </header>
                <div className="space-y-2">
                  {visible.map(lead => (
                    <Card key={lead.id} interactive className="p-3.5!">
                      <CardButton onClick={() => setSelected(lead)} className="block font-medium">{lead.customerName}</CardButton>
                      <div className="text-xs text-ink-3">{lead.vehicleInterest}</div>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="text-base font-semibold">{compactMoney(lead.budget)}</span>
                        <LeadHealth lead={lead} />
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-line pt-2.5 text-xs text-ink-3">
                        <LeadSource source={lead.source} />
                        <span>Score {lead.score}</span>
                      </div>
                    </Card>
                  ))}
                  {rows.length > visible.length && <Button variant="ghost" size="sm" className="w-full" onClick={() => setExpanded(e => [...e, s])}>Show {rows.length - visible.length} more</Button>}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <AnimatePresence>{selected && <LeadDrawer key={selected.id} lead={selected} onClose={() => setSelected(null)} />}</AnimatePresence>
    </Page>
  );
}
