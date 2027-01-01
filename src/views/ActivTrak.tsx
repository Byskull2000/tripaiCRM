import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, CircleCheck, RefreshCw, SearchX, ShieldCheck, TriangleAlert } from 'lucide-react';
import { ActivTrakDaily } from './ActivTrakDaily';
import { activityStatus, timeKinds } from './activityKinds';
import { TickBar } from '../components/charts/TickBar';
import { Avatar } from '../components/ui/Avatar';
import { Badge, StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { DetailList, EmptyState, Notice, SectionLabel } from '../components/ui/Details';
import { SearchInput } from '../components/ui/Field';
import { Count, Page, SummaryLink, Toolbar } from '../components/ui/Page';
import { FilterTabs } from '../components/ui/FilterTabs';
import { activityData } from '../data/activityData';
import type { ActivityLevel, SalespersonActivity } from '../data/activityData';
import { personWeek } from '../data/activtrakData';
import { cn } from '../lib/cn';
import { useUrlState } from '../lib/history';

type Filter = 'all' | 'alerts' | ActivityLevel;
const levels = Object.keys(activityStatus) as ActivityLevel[];
const countOf = (l: ActivityLevel) => activityData.filter(a => a.status === l).length;
const withAlerts = activityData.filter(a => a.alerts.length > 0).length;

const duration = (m: number) => (m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`);

const timeOf = (p: SalespersonActivity) => {
  const minutes = { productive: p.productiveTime, neutral: p.neutralTime, unproductive: p.unproductiveTime, idle: p.idleTime };
  const total = Object.values(minutes).reduce((s, n) => s + n, 0);
  return timeKinds.map(k => ({ ...k, minutes: minutes[k.key], share: (minutes[k.key] / total) * 100 }));
};

function PersonDetail({ person }: { person: SalespersonActivity }) {
  const week = personWeek(activityData.indexOf(person));
  return (
    <div className="grid gap-6 border-t border-line bg-panel/60 p-5 md:grid-cols-3">
      <div>
        <SectionLabel>Time today</SectionLabel>
        <DetailList items={timeOf(person).map(k => ({ label: k.label, value: <span className="flex items-center gap-2">{duration(k.minutes)}<span className="size-2 rounded-full" style={{ background: k.color }} /></span> }))} />
      </div>
      <div>
        <SectionLabel>Most used apps</SectionLabel>
        <DetailList items={person.topApps.map(a => ({ label: a.app, value: <span className={cn(a.category === 'Unproductive' && 'text-bad-ink')}>{duration(a.minutes)}</span> }))} />
      </div>
      <div className="space-y-4">
        {person.alerts.length > 0
          ? person.alerts.map(a => <Notice key={a} tone="bad" icon={TriangleAlert}>{a}</Notice>)
          : <Notice tone="good" icon={CircleCheck}>Everything is within the normal range.</Notice>}
        <div>
          <SectionLabel>Productive hours, last 7 workdays</SectionLabel>
          <div className="flex h-16 items-end gap-1.5">
            {week.map((d, i) => (
              <div key={i} title={`${d.day}: ${d.hours}h`} className="flex flex-1 flex-col items-center gap-1">
                <span className="w-full max-w-6 origin-bottom animate-grow-y rounded-t-[4px] bg-data" style={{ height: `${Math.round((d.hours / 7) * 44)}px`, animationDelay: `${i * 40}ms` }} />
                <span className="text-2xs text-ink-3">{d.day}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ActivTrak() {
  const [search, setSearch] = useUrlState<string>('q', '');
  const [filter, setFilter] = useUrlState<Filter>('status', 'all', ['all', 'alerts', ...levels]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const sync = () => { setSyncing(true); timer.current = setTimeout(() => setSyncing(false), 1500); };

  const q = search.trim().toLowerCase();
  const filtered = activityData.filter(a =>
    a.name.toLowerCase().includes(q) && (filter === 'all' || (filter === 'alerts' ? a.alerts.length > 0 : a.status === filter)));

  return (
    <Page
      title="Activity"
      description={<>{countOf('productive')} of {activityData.length} people are in work apps right now. <SummaryLink to={{ view: 'activtrak', query: { status: 'alerts' } }} scrollTo="people">{withAlerts} have an alert</SummaryLink>.</>}
      actions={<><Badge tone="good">ActivTrak connected</Badge><Button icon={RefreshCw} loading={syncing} onClick={sync}>{syncing ? 'Syncing' : 'Refresh'}</Button></>}
    >
      <Card>
        <CardHeader title="Right now" subtitle={`${activityData.length} people tracked`} />
        <TickBar ticks={activityData.length * 2} parts={levels.map(l => ({ ...activityStatus[l], value: countOf(l) }))} />
      </Card>

      <ActivTrakDaily />

      <div>
        <h2 id="people" className="scroll-mt-4 text-lg font-semibold">People</h2>
        <p className="text-ink-3">Open a person to see their day.</p>
      </div>
      <Toolbar endOnDesktop end={<Count value={filtered.length} one="person" many="people" />}>
        <FilterTabs<Filter> shown={filtered.length} className="max-md:order-1 max-md:grow-0!" label="Status" value={filter} onChange={setFilter} options={[
          { value: 'all', label: 'All', count: activityData.length },
          { value: 'alerts', label: 'Alerts', icon: TriangleAlert, count: withAlerts },
          ...levels.map(l => ({ value: l, label: activityStatus[l].label, count: countOf(l) })),
        ]} />
        <SearchInput value={search} onChange={setSearch} placeholder="Search salesperson" className="w-56 max-md:flex-1" />
      </Toolbar>

      {filtered.length === 0
        ? <EmptyState icon={SearchX} title="Nobody matches" hint="Try another name or status." />
        : (
          <Card flush className="@container divide-y divide-line overflow-hidden">
            {filtered.map(p => {
              const open = expanded === p.id;
              return (
                <div key={p.id}>
                  <button type="button" aria-expanded={open} onClick={() => setExpanded(open ? null : p.id)}
                    className="flex w-full items-center gap-4 px-5 py-3 text-left transition-colors hover:bg-panel focus-visible:-outline-offset-2 max-md:gap-3 max-md:px-4">
                    <Avatar name={p.name} status={activityStatus[p.status]} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 font-medium"><span>{p.name}</span>{p.alerts.length > 0 && <TriangleAlert aria-label="Has an alert" className="size-3.5 shrink-0 text-bad" />}</span>
                      <span className="block text-xs text-ink-3">{p.status === 'offline' ? `Last seen ${p.lastActivity}` : p.currentApp}</span>
                    </span>
                    <span className="w-28 @max-3xl:hidden"><StatusBadge status={activityStatus[p.status]} /></span>
                    <span className="w-44 @max-xl:hidden">
                      <span className="flex h-1.5 gap-0.5">{timeOf(p).map(k => <span key={k.key} className="h-full rounded-full" style={{ width: `${k.share}%`, background: k.color }} />)}</span>
                      <span className="mt-1 block text-2xs text-ink-3">{duration(p.productiveTime)} productive of {p.totalHours}h</span>
                    </span>
                    <span className="w-28 text-xs text-ink-3 @max-4xl:hidden">In at {p.loginTime}</span>
                    <span className="w-11 text-right text-base font-semibold tabular-nums">{p.productivityScore}%</span>
                    <ChevronDown className={cn('size-4 text-ink-3 transition-transform duration-200', open && 'rotate-180')} />
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                        <PersonDetail person={p} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </Card>
        )}

      <Notice icon={ShieldCheck} title="About this data">
        Activity data is collected in accordance with company policy and applicable law. Employees are notified that monitoring software is in use. Data is used for productivity insights and coaching purposes only. For configuration and privacy settings, visit the ActivTrak Admin Console.
      </Notice>
    </Page>
  );
}
