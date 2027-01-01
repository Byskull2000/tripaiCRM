import { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { CalendarX, CircleCheck, Clock, Inbox, MapPin, Target, Timer } from 'lucide-react';
import { RankBars } from '../components/charts/RankBars';
import { LeadDrawer } from '../components/LeadDrawer';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Card, CardHeader } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import type { Column } from '../components/ui/DataTable';
import { Notice } from '../components/ui/Details';
import { FilterSelect } from '../components/ui/Field';
import { Count, Toolbar } from '../components/ui/Page';
import { Segmented } from '../components/ui/Segmented';
import { StatStrip } from '../components/ui/StatStrip';
import { salespeople } from '../data/mockData';
import type { Lead } from '../data/mockData';
import { useInbox } from '../data/inbox';
import { duration, REPLY_GOAL, replyRanges, responseRows, responseSummary, waitingCustomers } from '../data/response';
import type { ResponseRow } from '../data/response';
import { cn } from '../lib/cn';
import { counted, percent } from '../lib/format';
import { useUrlState } from '../lib/history';

type Sort = 'reply' | 'missed';
const regions = [...new Set(salespeople.map(p => p.region))];
const wholePercent = (n: number) => `${Math.round(n)}%`;

/** Slowest first. People without answers go last: there is nothing to say about them yet. */
const order: Record<Sort, (a: ResponseRow, b: ResponseRow) => number> = {
  reply: (a, b) => (b.typical ?? -1) - (a.typical ?? -1),
  missed: (a, b) => b.missedRate - a.missedRate || b.person.noShowsMTD - a.person.noShowsMTD,
};

/** Red from four times the goal; between the goal and that, it is only a number. */
function Reply({ minutes }: { minutes: number | null }) {
  if (minutes === null) return <span className="text-ink-3">–</span>;
  return <span className={cn('font-medium tabular-nums', minutes > REPLY_GOAL * 4 ? 'text-bad-ink' : 'text-ink')}>{duration(minutes)}</span>;
}

const missed = (r: ResponseRow) => `${r.person.noShowsMTD} of ${r.person.appointmentsMTD}`;

const columns: Column<ResponseRow>[] = [
  { header: 'Name', cell: r => <span className="flex items-center gap-3"><Avatar name={r.person.name} /><span className="font-medium text-ink">{r.person.name}</span></span> },
  { header: 'Region', from: 'md', cell: r => r.person.region },
  { header: 'First reply', align: 'right', cell: r => <Reply minutes={r.typical} /> },
  { header: `Within ${REPLY_GOAL} min`, align: 'right', cell: r => (r.answered ? wholePercent(r.inGoal) : '–') },
  { header: 'Answers', from: 'md', align: 'right', cell: r => r.answered },
  { header: 'Waiting', from: 'lg', align: 'right', cell: r => (r.waiting ? <Badge tone="bad">{r.waiting}</Badge> : '–') },
  { header: 'Missed appointments', align: 'right', cell: r => <>{missed(r)} <span className="ml-1 inline-block w-9 font-medium text-ink">{wholePercent(r.missedRate)}</span></> },
];

/** How fast each person answers a new customer, and how many of their customers do not come. */
export function TeamResponse() {
  const [sort, setSort] = useUrlState<Sort>('sort', 'reply', ['reply', 'missed']);
  const [region, setRegion] = useUrlState<string>('region', 'all', ['all', ...regions]);
  const [selected, setSelected] = useState<Lead | null>(null);
  const waiting = waitingCustomers(useInbox().waiting);
  const rows = responseRows(waiting).filter(r => region === 'all' || r.person.region === region).sort(order[sort]);

  return (
    <>
      <StatStrip stats={[
        { label: 'Usual first reply', icon: Timer, value: responseSummary.typical, format: duration, hint: `the goal is ${REPLY_GOAL} min` },
        { label: `Within ${REPLY_GOAL} min`, icon: Target, value: responseSummary.inGoal, format: wholePercent, hint: 'of the first replies' },
        { label: 'Waiting for a reply', icon: Inbox, value: waiting.length, hint: 'customers right now' },
        { label: 'Missed appointments', icon: CalendarX, value: responseSummary.missedRate, format: percent, hint: `${responseSummary.missed} of ${responseSummary.appointments} this month` },
      ]} />

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader icon={Clock} title="How long new customers wait" subtitle="First replies in the last 30 days" />
          <RankBars items={replyRanges.map(r => ({ label: r.label, value: r.count }))} />
        </Card>
        <Card>
          <CardHeader icon={Inbox} title="Waiting right now" subtitle="They wrote and nobody has answered" />
          {waiting.length ? (
            <ul className="-mx-2 -mb-2">
              {waiting.map(({ message, lead }) => (
                <li key={message.id}>
                  <button type="button" onClick={() => setSelected(lead)} className="flex w-full items-center gap-3 rounded-tile px-2 py-2 text-left transition-colors hover:bg-panel">
                    <Avatar name={lead.customerName} />
                    <span className="min-w-0 flex-1"><span className="block font-medium">{lead.customerName}</span><span className="block text-xs text-ink-3">With {lead.assignedTo}</span></span>
                    <span className="text-xs text-ink-3">{message.time}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="flex items-center gap-2 text-ink-3"><CircleCheck className="size-4 text-good" />Everyone has an answer.</p>}
        </Card>
      </div>

      <Toolbar end={<Count value={rows.length} one="person" many="people" />}>
        <Segmented label="Sort by" value={sort} onChange={setSort} options={[{ value: 'reply', label: 'Slowest reply' }, { value: 'missed', label: 'Most missed appointments' }]} />
        <FilterSelect label="Region" icon={MapPin} value={region} onChange={setRegion} options={['all', ...regions].map(r => ({ value: r, label: r === 'all' ? 'All' : r }))} />
      </Toolbar>
      <DataTable columns={columns} rows={rows} rowKey={r => r.person.id} mobileRow={r => (
        <span className="flex items-center gap-3">
          <Avatar name={r.person.name} />
          <span className="min-w-0 flex-1">
            <span className="block font-medium">{r.person.name}</span>
            <span className="block text-xs text-ink-3">{sort === 'reply' ? `${counted(r.answered, 'answer')} · ${wholePercent(r.inGoal)} within ${REPLY_GOAL} min` : `${missed(r)} appointments missed`}</span>
          </span>
          {sort === 'reply' ? <Reply minutes={r.typical} /> : <span className="font-medium tabular-nums">{wholePercent(r.missedRate)}</span>}
        </span>
      )} />
      <Notice>Sample data: reply times and missed appointments are not real yet. They come from NEO CONNECT and the calendar. The first reply is the middle value, so one very slow answer does not change it.</Notice>
      <AnimatePresence>{selected && <LeadDrawer key={selected.id} lead={selected} onClose={() => setSelected(null)} />}</AnimatePresence>
    </>
  );
}
