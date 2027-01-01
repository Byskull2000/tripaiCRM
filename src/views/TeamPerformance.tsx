import { Award, MapPin, Percent, Timer, Trophy, UsersRound, Wallet } from 'lucide-react';
import { RankBars } from '../components/charts/RankBars';
import { Avatar } from '../components/ui/Avatar';
import { StatusBadge } from '../components/ui/Badge';
import { Card, CardHeader } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import type { Column } from '../components/ui/DataTable';
import { FigureRow, SectionLabel } from '../components/ui/Details';
import { FilterSelect } from '../components/ui/Field';
import { Meter } from '../components/ui/Meter';
import { Count, Page, Toolbar } from '../components/ui/Page';
import { Segmented } from '../components/ui/Segmented';
import { StatStrip } from '../components/ui/StatStrip';
import { salespeople, topPerformer } from '../data/mockData';
import type { Salesperson } from '../data/mockData';
import { useInbox } from '../data/inbox';
import { duration, responseSummary, waitingCustomers } from '../data/response';
import { cn } from '../lib/cn';
import { compactMoney, counted, percent } from '../lib/format';
import { personStatus } from '../lib/status';
import { TeamResponse } from './TeamResponse';
import { useUrlState } from '../lib/history';

type Metric = 'salesMTD' | 'salesYTD' | 'conversionRate' | 'avgDealValue';
const metrics: Record<Metric, { label: string; format: (n: number) => string }> = {
  salesMTD: { label: 'Sales MTD', format: String },
  salesYTD: { label: 'Sales YTD', format: String },
  conversionRate: { label: 'Conversion', format: percent },
  avgDealValue: { label: 'Average deal', format: compactMoney },
};
const metricKeys = Object.keys(metrics) as Metric[];

const regions = [...new Set(salespeople.map(p => p.region))];
const best = (m: Metric) => Math.max(...salespeople.map(p => p[m]));
const average = (rows: Salesperson[], m: Metric) => rows.reduce((s, p) => s + p[m], 0) / rows.length;

function SalesTab() {
  const [metric, setMetric] = useUrlState<Metric>('metric', 'salesMTD', metricKeys);
  const [region, setRegion] = useUrlState<string>('region', 'all', ['all', ...regions]);

  const { label, format } = metrics[metric];
  const ranked = salespeople.filter(p => region === 'all' || p.region === region).sort((a, b) => b[metric] - a[metric]);
  const byRegion = regions
    .map(r => ({ label: r, value: average(salespeople.filter(p => p.region === r), metric) }))
    .sort((a, b) => b.value - a.value)
    .map(r => ({ ...r, display: metric === 'salesMTD' || metric === 'salesYTD' ? r.value.toFixed(1) : format(r.value) }));

  const figure = (header: string, m: Metric): Column<Salesperson> => ({
    header, align: 'right', cell: p => <span className={cn(m === metric && 'font-medium text-ink')}>{metrics[m].format(p[m])}</span>,
  });

  return (
    <>
      <StatStrip stats={[
        { label: 'Team size', icon: UsersRound, value: salespeople.length },
        { label: 'Average sales MTD', icon: Award, value: average(salespeople, 'salesMTD').toFixed(1) },
        { label: 'Best conversion', icon: Percent, value: best('conversionRate'), format: percent },
        { label: 'Best average deal', icon: Wallet, value: best('avgDealValue'), format: compactMoney },
      ]} />

      <Toolbar end={<Count value={ranked.length} one="person" many="people" />}>
        <Segmented label="Metric" value={metric} onChange={setMetric} options={metricKeys.map(m => ({ value: m, label: metrics[m].label }))} />
        <FilterSelect label="Region" icon={MapPin} value={region} onChange={setRegion} options={['all', ...regions].map(r => ({ value: r, label: r === 'all' ? 'All' : r }))} />
      </Toolbar>

      <div className="grid items-start gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader title={`Top 10 by ${label.toLowerCase().replace('mtd', 'MTD').replace('ytd', 'YTD')}`} subtitle={region === 'all' ? 'All regions' : region} />
          <RankBars items={ranked.slice(0, 10).map(p => ({ label: p.name, hint: region === 'all' ? p.region : undefined, value: p[metric], display: format(p[metric]), leading: <Avatar name={p.name} /> }))} />
        </Card>
        <div className="space-y-4">
          <Card>
            <CardHeader icon={Trophy} title="Top performer" subtitle="This month" />
            <div className="mb-4 flex items-center gap-3">
              <Avatar name={topPerformer.name} size="lg" status={personStatus[topPerformer.status]} />
              <div className="min-w-0">
                <div className="truncate font-medium">{topPerformer.name}</div>
                <div className="text-xs text-ink-3">{topPerformer.region}</div>
              </div>
            </div>
            <FigureRow items={[{ label: 'Sales MTD', value: topPerformer.salesMTD }, { label: 'Conversion', value: percent(topPerformer.conversionRate) }, { label: 'Leads', value: topPerformer.leadsAssigned }]} />
            <SectionLabel className="mt-5">Compared with the best of the team</SectionLabel>
            <ul className="space-y-2.5">
              {metricKeys.map(m => (
                <li key={m} className="flex items-center gap-3 text-xs">
                  <span className="w-24 text-ink-3">{metrics[m].label}</span>
                  <Meter value={(topPerformer[m] / best(m)) * 100} className="flex-1" />
                  <span className="w-9 text-right tabular-nums">{Math.round((topPerformer[m] / best(m)) * 100)}%</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardHeader icon={MapPin} title="By region" subtitle={`Average per person, ${label}`} />
            <RankBars items={byRegion} />
          </Card>
        </div>
      </div>

      <Card flush className="overflow-hidden">
        <CardHeader title="Leaderboard" subtitle={`Sorted by ${label}`} inset />
        <DataTable bare rows={ranked} rowKey={p => p.id}
          columns={[
            {
              header: 'Name',
              cell: (p, i) => (
                <span className="flex items-center gap-3">
                  <span className="w-5 text-right text-xs text-ink-3 tabular-nums">{i + 1}</span>
                  <Avatar name={p.name} />
                  <span className="font-medium text-ink">{p.name}</span>
                </span>
              ),
            },
            { header: 'Region', cell: p => p.region },
            { header: 'Status', from: 'lg', cell: p => <StatusBadge status={personStatus[p.status]} /> },
            figure('Sales MTD', 'salesMTD'),
            { ...figure('Sales YTD', 'salesYTD'), from: 'md' },
            figure('Conversion', 'conversionRate'),
            figure('Average deal', 'avgDealValue'),
            { header: 'Leads', from: 'md', align: 'right', cell: p => p.leadsAssigned },
          ]}
          mobileRow={p => (
            <span className="flex items-center gap-3">
              <Avatar name={p.name} />
              <span className="min-w-0 flex-1"><span className="block font-medium">{p.name}</span><span className="block text-xs text-ink-3">{p.region}</span></span>
              <span className="font-medium tabular-nums">{format(p[metric])}</span>
            </span>
          )} />
      </Card>
    </>
  );
}

type Tab = 'sales' | 'response';
const description = (waiting: number): Record<Tab, string> => ({
  sales: `${topPerformer.name} leads the month with ${topPerformer.salesMTD} vehicles. The team average is ${average(salespeople, 'salesMTD').toFixed(1)}.`,
  response: `A new customer usually waits ${duration(responseSummary.typical)} for the first reply. ${counted(waiting, 'customer is', 'customers are')} waiting now.`,
});

export function TeamPerformance({ section, onSection }: { section?: string; onSection: (tab: Tab) => void }) {
  const tab: Tab = section === 'response' ? 'response' : 'sales';
  const waiting = waitingCustomers(useInbox().waiting).length;
  return (
    <Page title="Performance" description={description(waiting)[tab]}>
      <Segmented label="Section" value={tab} onChange={onSection} className="self-start" options={[
        { value: 'sales', label: 'Sales', icon: Trophy },
        { value: 'response', label: 'Response', icon: Timer },
      ]} />
      {tab === 'sales' ? <SalesTab /> : <TeamResponse />}
    </Page>
  );
}
