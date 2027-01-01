import { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { CalendarCheck, CalendarDays, CalendarX, Car, Check, CircleDot, List, Plus, Shapes, X } from 'lucide-react';
import { Tile } from '../components/ui/Avatar';
import { Badge, StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { DetailList, EmptyState, FigureRow, SectionLabel } from '../components/ui/Details';
import { Filters } from '../components/ui/Filters';
import { FilterSelect } from '../components/ui/Field';
import { Drawer } from '../components/ui/Overlay';
import { Count, Page, SummaryLink, Toolbar } from '../components/ui/Page';
import { Segmented } from '../components/ui/Segmented';
import { StatStrip } from '../components/ui/StatStrip';
import { demoToast } from '../components/ui/toast';
import { appointments, localDate } from '../data/mockData';
import type { Appointment } from '../data/mockData';
import { cn } from '../lib/cn';
import { dayLabel, daysSince } from '../lib/format';
import { appointmentIcon } from '../lib/icons';
import { appointmentStatus, appointmentType } from '../lib/status';
import { useUrlState } from '../lib/history';

const types = Object.keys(appointmentType) as Appointment['type'][];
const statuses = Object.keys(appointmentStatus) as Appointment['status'][];

/** "1:30 PM" in minutes, to sort a day. */
function minutes(time: string): number {
  const [clock, half] = time.split(' ');
  const [h, m] = clock.split(':').map(Number);
  return ((h % 12) + (half === 'PM' ? 12 : 0)) * 60 + m;
}

const sorted = [...appointments].sort((a, b) => a.date.localeCompare(b.date) || minutes(a.time) - minutes(b.time));
const isUpcoming = (a: Appointment) => daysSince(a.date) <= 0;
const nextWeek = sorted.filter(a => isUpcoming(a) && daysSince(a.date) >= -7 && a.status !== 'cancelled');

function DayList({ rows, onSelect }: { rows: Appointment[]; onSelect: (a: Appointment) => void }) {
  return (
    <ul className="@container divide-y divide-line">
      {rows.map(a => (
        <li key={a.id}>
          <button type="button" onClick={() => onSelect(a)} className="flex w-full items-center gap-x-4 gap-y-0.5 px-5 py-3 text-left transition-colors hover:bg-panel focus-visible:-outline-offset-2 max-md:px-4 @max-md:flex-wrap">
            <span className="w-16 shrink-0 text-xs font-medium tabular-nums @max-md:flex-1 @max-md:text-ink-2">{a.time}</span>
            <span className="@max-md:hidden"><Tile icon={appointmentIcon[a.type]} /></span>
            <span className="min-w-0 flex-1 @max-md:order-last @max-md:basis-full">
              <span className="block font-medium">{a.customerName}</span>
              <span className="block text-xs text-ink-3">{appointmentType[a.type]} · {a.vehicle}</span>
            </span>
            <span className="w-40 truncate text-xs text-ink-3 @max-2xl:hidden">{a.salesperson}</span>
            <span className="flex w-24 justify-end @max-md:w-auto"><StatusBadge status={appointmentStatus[a.status]} /></span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function MonthGrid({ rows, day, onPick }: { rows: Appointment[]; day: string; onPick: (day: string) => void }) {
  const [now] = useState(() => new Date());
  const year = now.getFullYear(), month = now.getMonth();
  const today = localDate(now);
  const total = new Date(year, month + 1, 0).getDate();
  const offset = new Date(year, month, 1).getDay();
  return (
    <Card>
      <CardHeader title={now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} subtitle="Pick a day to see its appointments" />
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <span key={d} className="pb-1 text-2xs text-ink-3">{d}</span>)}
        {Array.from({ length: offset }, (_, i) => <span key={`blank-${i}`} />)}
        {Array.from({ length: total }, (_, i) => {
          const date = localDate(new Date(year, month, i + 1));
          const count = rows.filter(a => a.date === date).length;
          return (
            <button key={date} type="button" onClick={() => onPick(date)} aria-pressed={date === day} aria-label={`${dayLabel(date)}, ${count} appointments`}
              className={cn('flex h-14 flex-col items-center justify-center gap-1 rounded-control transition-colors',
                date === day ? 'bg-ink text-white' : count ? 'bg-panel hover:bg-sunken' : 'text-ink-3 hover:bg-panel',
                date === today && date !== day && 'font-semibold ring-1 ring-accent ring-inset')}>
              {i + 1}
              <span className="flex h-1 gap-0.5">{Array.from({ length: Math.min(count, 4) }, (_, k) => <span key={k} className={cn('size-1 rounded-full', date === day ? 'bg-white' : 'bg-data')} />)}</span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

export function Appointments() {
  const [view, setView] = useUrlState<'list' | 'calendar'>('view', 'list', ['list', 'calendar']);
  const [type, setType] = useUrlState<Appointment['type'] | 'all'>('type', 'all', ['all', ...types]);
  const [status, setStatus] = useUrlState<Appointment['status'] | 'all'>('status', 'all', ['all', ...statuses]);
  const [day, setDay] = useUrlState<string>('day', localDate());
  const [selected, setSelected] = useState<Appointment | null>(null);

  const filtered = sorted.filter(a => (type === 'all' || a.type === type) && (status === 'all' || a.status === status));
  const upcoming = filtered.filter(isUpcoming);
  const past = filtered.filter(a => !isUpcoming(a));
  const days = [...new Set(upcoming.map(a => a.date))];
  const ofDay = filtered.filter(a => a.date === day);
  const today = appointments.filter(a => daysSince(a.date) === 0);
  const pendingToday = today.filter(a => a.status === 'pending').length;

  return (
    <Page
      title="Appointments"
      description={<>{today.length} today. {pendingToday ? <><SummaryLink to={{ view: 'appointments', query: { status: 'pending' } }}>{pendingToday} still {pendingToday === 1 ? 'needs' : 'need'} to be confirmed</SummaryLink>.</> : 'All confirmed.'}</>}
      actions={<Button variant="primary" icon={Plus} onClick={() => demoToast('Create appointment')}>New appointment</Button>}
    >
      <StatStrip stats={[
        { label: 'Today', icon: CalendarDays, value: today.length },
        { label: 'Next 7 days', icon: CalendarCheck, value: nextWeek.length },
        { label: 'Test drives', icon: Car, value: appointments.filter(a => a.type === 'test-drive').length },
        { label: 'Confirmed', icon: Check, value: appointments.filter(a => a.status === 'confirmed').length },
      ]} />

      <Toolbar end={<Count value={filtered.length} one="appointment" />}>
        <Segmented label="View" className="max-md:flex-1" value={view} onChange={setView} options={[{ value: 'list', label: 'Agenda', icon: List }, { value: 'calendar', label: 'Calendar', icon: CalendarDays }]} />
        <Filters results={`${filtered.length} ${filtered.length === 1 ? 'appointment' : 'appointments'}`}
          active={[type, status].filter(v => v !== 'all').length}
          onClear={() => { setType('all'); setStatus('all'); }}>
          <FilterSelect label="Type" icon={Shapes} value={type} onChange={setType} options={[{ value: 'all', label: 'All' }, ...types.map(t => ({ value: t, label: appointmentType[t] }))]} />
          <FilterSelect label="Status" icon={CircleDot} value={status} onChange={setStatus} options={[{ value: 'all', label: 'All' }, ...statuses.map(s => ({ value: s, label: appointmentStatus[s].label }))]} />
        </Filters>
      </Toolbar>

      {view === 'list' && (
        <div className="space-y-5">
          {days.map(d => (
            <section key={d}>
              <h2 className="mb-2 flex items-center gap-2 font-medium">{dayLabel(d)}<span className="text-xs font-normal text-ink-3">{upcoming.filter(a => a.date === d).length}</span></h2>
              <Card flush className="overflow-hidden"><DayList rows={upcoming.filter(a => a.date === d)} onSelect={setSelected} /></Card>
            </section>
          ))}
          {past.length > 0 && (
            <section>
              <h2 className="mb-2 flex items-center gap-2 font-medium text-ink-3">Earlier<span className="text-xs font-normal">{past.length}</span></h2>
              <Card flush className="overflow-hidden"><DayList rows={past} onSelect={setSelected} /></Card>
            </section>
          )}
          {!filtered.length && <EmptyState icon={CalendarX} title="No appointments match" hint="Change the type or the status." />}
        </div>
      )}

      {view === 'calendar' && (
        <div className="grid items-start gap-4 lg:grid-cols-[1.2fr_1fr]">
          <MonthGrid rows={filtered} day={day} onPick={setDay} />
          <Card flush className="overflow-hidden">
            <CardHeader title={dayLabel(day)} subtitle={<Count value={ofDay.length} one="appointment" />} inset />
            <div className="border-t border-line" />
            {ofDay.length ? <DayList rows={ofDay} onSelect={setSelected} /> : <p className="px-5 py-10 text-center text-ink-3">Nothing scheduled.</p>}
          </Card>
        </div>
      )}

      <AnimatePresence>
        {selected && (
          <Drawer key={selected.id} title={selected.customerName} subtitle={selected.vehicle} media={<Tile icon={appointmentIcon[selected.type]} size="lg" />} onClose={() => setSelected(null)}
            footer={<>
              <Button variant="primary" icon={Check} onClick={() => demoToast('Appointment confirmed')}>Confirm</Button>
              <Button variant="danger" icon={X} onClick={() => demoToast('Appointment cancelled')}>Cancel visit</Button>
            </>}>
            <FigureRow items={[
              { label: 'Date', value: dayLabel(selected.date) },
              { label: 'Time', value: selected.time },
              { label: 'Type', value: appointmentType[selected.type] },
            ]} />
            <div>
              <SectionLabel>Details</SectionLabel>
              <DetailList items={[
                { label: 'Status', value: <StatusBadge status={appointmentStatus[selected.status]} /> },
                { label: 'Salesperson', value: selected.salesperson },
                { label: 'Vehicle', value: selected.vehicle },
                { label: 'Phone', value: selected.phone },
              ]} />
            </div>
            <div>
              <SectionLabel>Notes</SectionLabel>
              <p className="text-ink-2">{selected.notes}</p>
            </div>
            {daysSince(selected.date) === 0 && <Badge tone="info">Happening today</Badge>}
          </Drawer>
        )}
      </AnimatePresence>
    </Page>
  );
}
