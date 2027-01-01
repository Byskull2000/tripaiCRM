import { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { ArrowRight, CalendarDays, CarFront, CircleCheck, CircleDollarSign, HandCoins, HeartPulse, ListChecks, Megaphone, Target, TrendingUp, Trophy, Wallet } from 'lucide-react';
import { TickBar } from '../components/charts/TickBar';
import { RankBars } from '../components/charts/RankBars';
import { TrendArea } from '../components/charts/TrendArea';
import { DecisionRow } from '../components/DecisionRow';
import { LeadDrawer } from '../components/LeadDrawer';
import { LeadRow } from '../components/LeadCells';
import { leadColumns } from '../components/leadColumns';
import { currentUser } from '../components/navigation';
import type { View } from '../components/navigation';
import { Avatar, AvatarStack } from '../components/ui/Avatar';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import { Page, SummaryLink } from '../components/ui/Page';
import { Delta, StatStrip } from '../components/ui/StatStrip';
import { adQueue, adTotal, atRisk, growth, healthMeta, openLeads, pipelineHealth, pipelineValue, RISK_DAYS } from '../data/insights';
import { inventoryByCategory, kpiData, leadSourceData, leads, monthlySalesData, salespeople } from '../data/mockData';
import { sourceMeta, vehicleCategoryMeta } from '../lib/icons';
import type { Lead } from '../data/mockData';
import { profitSummary } from '../data/profit';
import { valueOf } from '../data/round';
import { useRound } from '../data/roundProgress';
import { compactMoney, money, percent } from '../lib/format';

const topSalespeople = [...salespeople].sort((a, b) => a.rank - b.rank).slice(0, 7);
const activeNow = salespeople.filter(s => s.status === 'active');
const recentLeads = [...leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);

const greeting = (hour: number) => (hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');

/** Door to the daily round: the next decisions, and one button to go through them. */
function RoundCard({ onNavigate }: { onNavigate: (view: View, search?: string) => void }) {
  const { open, pending, done } = useRound();
  const next = [...pending, ...open.filter(d => !pending.includes(d))].slice(0, 3);

  return (
    <Card className="flex flex-col lg:max-xl:col-span-2">
      <CardHeader icon={ListChecks} title="Your daily round"
        action={<Badge tone={open.length ? 'accent' : 'good'}>{open.length ? `${open.length} ${open.length === 1 ? 'decision' : 'decisions'}` : 'Done'}</Badge>} />
      {open.length ? (
        <ol className="-mx-2 mb-4 space-y-0.5">
          {next.map(d => <DecisionRow key={d.id} decision={d} onOpen={() => onNavigate('round', d.id)} />)}
        </ol>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-1 pb-4 text-center">
          <CircleCheck className="mb-1 size-7 text-good" strokeWidth={1.6} />
          <div className="font-medium">Done for today</div>
          <p className="text-xs text-ink-3">You acted on {compactMoney(valueOf(done))}. The next round is ready tomorrow.</p>
        </div>
      )}
      <Button variant={open.length ? 'primary' : 'secondary'} className="mt-auto w-full" onClick={() => onNavigate('round')}>
        {!open.length ? 'See what you decided' : done.length || pending.length < open.length ? 'Continue the round' : `Start the round, ${compactMoney(valueOf(open))} at stake`}
      </Button>
    </Card>
  );
}

export function ExecutiveDashboard({ onNavigate }: { onNavigate: (view: View, search?: string) => void }) {
  const [selected, setSelected] = useState<Lead | null>(null);
  const [now] = useState(() => new Date());

  const viewAll = (view: View, label = 'View all') => (
    <Button variant="ghost" size="sm" onClick={() => onNavigate(view)} className="-my-1.5 -mr-2">{label}<ArrowRight className="size-3.5" /></Button>
  );

  return (
    <Page
      title={`${greeting(now.getHours())}, ${currentUser.firstName}`}
      description={<><SummaryLink to={{ view: 'leads', query: { health: 'risk' } }}>{atRisk.count} leads need a follow-up</SummaryLink>. <span className="font-medium text-bad-ink">{compactMoney(atRisk.value)}</span> has gone quiet for {RISK_DAYS}+ days.</>}
      actions={
        <>
          <button type="button" onClick={() => onNavigate('salesperson')} className="flex h-9 items-center gap-2 rounded-full pr-1 text-xs text-ink-3 transition-colors hover:text-ink">
            <AvatarStack names={activeNow.map(s => s.name)} />
            {activeNow.length} active now
          </button>
          <span className="flex h-9 items-center gap-2 rounded-control px-3 text-xs font-medium ring-1 ring-line ring-inset max-md:hidden">
            <CalendarDays className="size-3.5 text-ink-3" />
            {now.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' })}
          </span>
        </>
      }
    >
      {/* Decide: what cannot wait */}
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-[1.35fr_1fr_1fr]">
        <RoundCard onNavigate={onNavigate} />

        <Card>
          <CardHeader icon={HeartPulse} title="Pipeline health" action={viewAll('leads', 'Leads')} />
          <div className="mb-3 flex items-baseline gap-2">
            <span className="text-2xl font-semibold tracking-[-0.03em]"><AnimatedNumber value={pipelineValue} format={compactMoney} /></span>
            <span className="text-xs text-ink-3">in {openLeads.length} open leads</span>
          </div>
          <TickBar parts={pipelineHealth.map(h => ({ ...healthMeta[h.health], value: h.count, detail: compactMoney(h.value) }))} />
        </Card>

        <Card>
          <CardHeader icon={Megaphone} title="Ad approvals" action={viewAll('marketing', 'Review')} />
          <div className="mb-3 flex items-baseline gap-2">
            <span className="text-2xl font-semibold tracking-[-0.03em]"><AnimatedNumber value={adQueue.waiting} /></span>
            <span className="text-xs text-ink-3">of {adTotal} ads are waiting for you</span>
          </div>
          <TickBar ticks={adTotal} parts={[
            { label: 'Waiting', value: adQueue.waiting, tone: 'accent' },
            { label: 'Approved', value: adQueue.approved, tone: 'info' },
            { label: 'Queued', value: adQueue.queued, tone: 'neutral' },
            { label: 'Posted', value: adQueue.posted, tone: 'good' },
          ]} />
        </Card>
      </div>

      {/* Know: how the month is going */}
      <StatStrip stats={[
        { label: 'Revenue this month', icon: CircleDollarSign, value: kpiData.totalRevenueMTD, format: compactMoney, delta: growth.revenue, hint: `${compactMoney(kpiData.totalRevenueYTD)} this year` },
        { label: 'Vehicles sold', icon: CarFront, value: kpiData.vehiclesSoldMTD, delta: growth.units, hint: `${kpiData.vehiclesSoldYTD.toLocaleString('en-US')} this year` },
        { label: 'Average deal', icon: Wallet, value: kpiData.avgDealValue, format: money, delta: growth.dealValue, hint: 'per vehicle' },
        { label: 'Conversion rate', icon: TrendingUp, value: kpiData.conversionRate, format: percent, hint: 'team average' },
        { label: 'Leads', icon: Target, value: kpiData.leadsThisMonth, hint: `${kpiData.newLeadsToday} new today`, onClick: () => onNavigate('leads') },
        { label: 'Appointments today', icon: CalendarDays, value: kpiData.appointmentsToday, hint: `${kpiData.testDrivesToday} test drives`, onClick: () => onNavigate('appointments') },
        { label: 'Vehicles in stock', icon: CarFront, value: kpiData.inventoryCount, hint: `${kpiData.availableCount} available`, onClick: () => onNavigate('inventory') },
        { label: 'Profit per car sold', icon: HandCoins, value: profitSummary.perSoldCar, format: money, hint: 'with sample costs', onClick: () => onNavigate('inventory', 'profit') },
      ]} />

      {/* Understand: trends and mix */}
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader title="Monthly revenue" subtitle="Last 12 months" action={<Delta value={growth.revenue} />} />
          <TrendArea data={monthlySalesData} x="month" format={compactMoney} height={290} series={[{ key: 'revenue', name: 'Revenue' }]} />
        </Card>
        <Card>
          <CardHeader title="Lead sources" subtitle={`Share of ${leads.length} leads`} />
          <RankBars dense items={leadSourceData.map(s => ({ label: s.name, value: s.value, display: `${s.value}%`, ...sourceMeta(s.name) }))} />
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader icon={Trophy} title="Top performers" subtitle="Vehicles sold this month" action={viewAll('team-performance')} />
          <RankBars items={topSalespeople.map(s => ({ label: s.name, hint: s.region, value: s.salesMTD, leading: <Avatar name={s.name} /> }))} />
        </Card>
        <Card>
          <CardHeader icon={CarFront} title="Inventory by category" subtitle={`${kpiData.inventoryCount} vehicles`} action={viewAll('inventory')} />
          <RankBars items={inventoryByCategory.map(c => ({ label: c.category, value: c.count, ...vehicleCategoryMeta(c.category) }))} />
        </Card>
      </div>

      <Card flush className="overflow-hidden">
        <CardHeader title="Recent leads" action={viewAll('leads')} inset />
        <DataTable bare rows={recentLeads} rowKey={l => l.id} onRowClick={setSelected} mobileRow={l => <LeadRow lead={l} />}
          columns={[leadColumns.customer, leadColumns.source, leadColumns.owner, leadColumns.score, leadColumns.stage, leadColumns.health, leadColumns.budget]} />
      </Card>

      <AnimatePresence>{selected && <LeadDrawer key={selected.id} lead={selected} onClose={() => setSelected(null)} />}</AnimatePresence>
    </Page>
  );
}
