import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  CalendarCheck, CarFront, Check, CircleCheck, Database, Info, LoaderCircle, Megaphone, MessageCircle, MousePointerClick, Phone,
  PhoneCall, Play, Reply, RotateCcw, Route, Trophy, Truck, Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Tile } from './ui/Avatar';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { FigureRow, Notice } from './ui/Details';
import { Modal } from './ui/Overlay';
import { Segmented } from './ui/Segmented';
import { commission, dealValue, stepsByMode } from '../data/liveDemo';
import type { DemoMode, IconName } from '../data/liveDemo';
import { kpiData } from '../data/mockData';
import { cn } from '../lib/cn';
import { money } from '../lib/format';
import { AmazonLogo } from '../lib/brandIcons';

const stepIcon: Record<IconName, LucideIcon> = {
  megaphone: Megaphone,
  'mouse-pointer': MousePointerClick,
  zap: Zap,
  'message-circle': MessageCircle,
  reply: Reply,
  'phone-call': PhoneCall,
  'calendar-check': CalendarCheck,
  trophy: Trophy,
  database: Database,
  truck: Truck,
  phone: Phone,
};

const modes: Record<DemoMode, { label: string; icon: LucideIcon; intro: string; note?: string; doneTitle: string; done: string }> = {
  full: {
    label: 'Full journey', icon: Route,
    intro: 'Follow one customer from a Meta ad to a signed deal.',
    doneTitle: `Deal closed for ${money(dealValue)}`,
    done: 'TripAI turned an ad click into a closed deal in 18 hours.',
  },
  neo: {
    label: 'NEO CONNECT', icon: Zap,
    intro: 'See how a new lead gets to the CRM and to the right salesperson.',
    note: 'TripAI sends lead data to NEO CONNECT. It does not replace it.',
    doneTitle: 'Lead handed over to NEO CONNECT',
    done: 'The lead is assigned, the pipeline is up to date and the follow-up task is created.',
  },
  cdk: {
    label: 'CDK inventory', icon: CarFront,
    intro: 'Look up a vehicle in CDK and reserve it for a customer.',
    note: `All ${kpiData.inventoryCount} vehicles come from the CDK feed. Nobody types them in.`,
    doneTitle: 'Vehicle reserved in CDK',
    done: 'Every salesperson sees the reservation, so the car cannot be promised twice.',
  },
  amazon: {
    label: 'Amazon Connect', icon: AmazonLogo,
    intro: 'Watch the automatic call, SMS and email to one customer.',
    note: 'TripAI starts the whole sequence. The salesperson joins when the customer answers.',
    doneTitle: 'Appointment booked through Amazon Connect',
    done: 'The customer was reached by phone, SMS and email, and picked a time.',
  },
};
const modeKeys = Object.keys(modes) as DemoMode[];

export function LiveDemoModal({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<DemoMode>('full');
  /** -1: not started. steps.length: finished. */
  const [current, setCurrent] = useState(-1);

  const steps = stepsByMode[mode];
  const { icon: ModeIcon, ...info } = modes[mode];
  const started = current >= 0;
  const finished = current >= steps.length;

  useEffect(() => {
    if (current < 0 || current >= steps.length) return;
    const t = setTimeout(() => setCurrent(c => c + 1), steps[current].duration);
    return () => clearTimeout(t);
  }, [current, steps]);

  return (
    <Modal wide title="Live demo" subtitle="Simulated with demo data" media={<Tile icon={Play} tone="ink" />} onClose={onClose}
      footer={finished ? <><Button icon={RotateCcw} onClick={() => setCurrent(0)}>Run again</Button><Button variant="primary" onClick={onClose}>Back to the app</Button></> : undefined}>
      <Segmented label="Story" value={mode} onChange={m => { setMode(m); setCurrent(-1); }} options={modeKeys.map(m => ({ value: m, label: modes[m].label, icon: modes[m].icon }))} />

      {!started && (
        <div key={mode} className="flex animate-rise flex-col items-center py-8 text-center">
          <Tile icon={ModeIcon} size="lg" tone="accent" />
          <h3 className="mt-4 text-xl font-semibold">{info.label}</h3>
          <p className="mt-1 max-w-sm text-base text-ink-3">{info.intro}</p>
          {info.note && <div className="mt-4 max-w-md text-left"><Notice icon={Info}>{info.note}</Notice></div>}
          <Button variant="primary" icon={Play} className="mt-6" onClick={() => setCurrent(0)}>Start, {steps.length} steps</Button>
        </div>
      )}

      {finished && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-good-soft p-5 text-center">
          <CircleCheck className="mx-auto size-7 text-good" strokeWidth={1.6} />
          <h3 className="mt-2 text-lg font-semibold">{info.doneTitle}</h3>
          <p className="text-ink-2">{info.done}</p>
          {mode === 'full' && <div className="mx-auto mt-4 max-w-sm rounded-xl bg-white"><FigureRow items={[{ label: 'Cycle time', value: '18 h' }, { label: 'Deal value', value: money(dealValue) }, { label: 'Commission', value: money(commission) }]} /></div>}
        </motion.div>
      )}

      {started && (
        <ol aria-live="polite">
          {steps.map((step, i) => {
            const state = i < current ? 'done' : i === current ? 'active' : 'pending';
            const Icon = state === 'done' ? Check : state === 'active' ? LoaderCircle : stepIcon[step.icon];
            return (
              <li key={step.id} className={cn('relative flex gap-3.5 pb-5 transition-opacity duration-300 last:pb-0', state === 'pending' && 'opacity-45')}>
                {i < steps.length - 1 && (
                  <span className="absolute top-9 bottom-1 left-[15.5px] w-px bg-line-strong">
                    <span className={cn('block h-full w-full origin-top bg-good transition-transform duration-500 ease-soft', state === 'done' ? 'scale-y-100' : 'scale-y-0')} />
                  </span>
                )}
                <span className={cn('z-1 flex size-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300',
                  state === 'done' ? 'bg-good-soft text-good-ink' : state === 'active' ? 'bg-accent text-white' : 'bg-panel text-ink-3')}>
                  <Icon className={cn('size-4', state === 'active' && 'animate-spin')} />
                </span>
                <div className="min-w-0 flex-1 pt-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-medium">{step.title}</span>
                    <Badge tone={state === 'active' ? 'accent' : 'neutral'}>{step.channel}</Badge>
                  </div>
                  <p className="mt-0.5 text-ink-2">{step.description}</p>
                  {state === 'done' && (
                    <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="overflow-hidden text-xs text-ink-3">{step.detail}</motion.p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Modal>
  );
}
