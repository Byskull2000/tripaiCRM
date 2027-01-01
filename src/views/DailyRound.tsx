import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, CircleCheck, Clock, Pencil, RotateCcw, Scale, Undo2, UserRoundCheck } from 'lucide-react';
import { AdPreviewCard } from '../components/AdPreviewCard';
import { DecisionRow } from '../components/DecisionRow';
import { LeadDrawer } from '../components/LeadDrawer';
import type { View } from '../components/navigation';
import { Badge } from '../components/ui/Badge';
import { Button, IconButton } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { FigureRow, Notice, SectionLabel } from '../components/ui/Details';
import { Textarea } from '../components/ui/Field';
import { Page } from '../components/ui/Page';
import { SwipeCard } from '../components/ui/SwipeCard';
import type { SwipeDirection } from '../components/ui/SwipeCard';
import { beyondRound, decisions, valueOf } from '../data/round';
import type { Decision, DecisionKind } from '../data/round';
import { answerDecision, restartRound, resumeLater, undoDecision, useRound } from '../data/roundProgress';
import type { Answer } from '../data/roundProgress';
import type { Lead } from '../data/mockData';
import { replyDecisionId, useInbox } from '../data/inbox';
import { cn } from '../lib/cn';
import { compactMoney, money } from '../lib/format';
import type { StatusMeta } from '../lib/status';
import { useMediaQuery } from '../lib/useMediaQuery';

const kindMeta: Record<DecisionKind, StatusMeta> = {
  reply: { label: 'Waiting for a reply', tone: 'bad' },
  lead: { label: 'Lead at risk', tone: 'bad' },
  car: { label: 'Aging car', tone: 'warn' },
  buy: { label: 'Car to buy', tone: 'info' },
  ad: { label: 'Ad to approve', tone: 'accent' },
};

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

/** One segment per decision, like the stories of a social app. */
function RoundProgress({ answers, currentId }: { answers: Readonly<Record<string, Answer>>; currentId?: string }) {
  const decided = decisions.filter(d => answers[d.id]).length;
  return (
    <div role="progressbar" aria-label="Progress of the round" aria-valuemin={0} aria-valuemax={decisions.length} aria-valuenow={decided} className="flex gap-1">
      {decisions.map(d => (
        <span key={d.id} className={cn('h-1 flex-1 overflow-hidden rounded-full', d.id === currentId ? 'bg-data-mid' : 'bg-line-strong')}>
          <span className={cn('block h-full origin-left rounded-full transition-transform duration-500 ease-soft', answers[d.id] ? 'scale-x-100' : 'scale-x-0', answers[d.id] === 'later' ? 'bg-warn' : 'bg-data')} />
        </span>
      ))}
    </div>
  );
}

interface DecisionCardProps {
  decision: Decision;
  draft: string;
  onDraft: (text: string) => void;
  onAnswer: (answer: Answer) => void;
  onOpenLead: (lead: Lead) => void;
  focus: boolean;
}

/** Title that takes the focus when the content changes, so keyboard and screen reader users follow along. */
function StepTitle({ focus, className, children }: { focus: boolean; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (focus) ref.current?.focus({ preventScroll: true }); }, [focus]);
  return <h2 ref={ref} tabIndex={-1} className={cn('text-xl font-semibold text-balance outline-none', className)}>{children}</h2>;
}

function DecisionCard({ decision: d, draft, onDraft, onAnswer, onOpenLead, focus }: DecisionCardProps) {
  const kind = kindMeta[d.kind];

  return (
    <>
      <div className="space-y-4 p-5 max-md:p-4">
        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <Badge tone={kind.tone}>{kind.label}</Badge>
            {d.value !== undefined && <span className="font-semibold tabular-nums">{money(d.value)}</span>}
          </div>
          <StepTitle focus={focus}>{d.headline}</StepTitle>
          {d.detail && <p className="mt-1 text-base text-ink-3">{d.detail}</p>}
        </div>

        {d.facts && <FigureRow items={d.facts} />}
        {d.ad && <AdPreviewCard ad={d.ad} />}

        {d.draft && (
          <label className="block">
            <span className="mb-1.5 flex items-center justify-between gap-3 text-xs">
              <span className="font-medium text-ink-2">{d.draft.label}</span>
              <span className="flex items-center gap-1 text-ink-3"><Pencil className="size-3" />Edit it if you like</span>
            </span>
            <Textarea value={draft} onChange={e => onDraft(e.target.value)} maxLength={600} />
            {d.draft.to && <span className="mt-1.5 block text-xs text-ink-3">To {d.draft.to}</span>}
          </label>
        )}

        {d.note && <Notice icon={d.lead ? UserRoundCheck : d.kind === 'car' ? Scale : undefined}>{d.note}</Notice>}
        {d.lead && <Button variant="ghost" size="sm" className="-ml-2.5" onClick={() => onOpenLead(d.lead!)}>See everything about {d.name.split(' ')[0]}<ArrowRight className="size-3.5" /></Button>}
      </div>

      {/* Stays in reach of the thumb while the card scrolls. */}
      <footer className="sticky bottom-0 z-10 grid grid-cols-2 gap-2 rounded-b-card border-t border-line bg-white px-5 py-4 max-md:px-4 sm:grid-cols-[1fr_auto_auto]">
        <Button variant="primary" icon={Check} disabled={!!d.draft && !draft.trim()} className="max-sm:col-span-2" onClick={() => onAnswer('main')}>{d.main.label}</Button>
        <Button onClick={() => onAnswer('alt')}>{d.alt.label}</Button>
        <Button variant="ghost" icon={Clock} onClick={() => onAnswer('later')}>Later</Button>
      </footer>
    </>
  );
}

function RoundSummary({ onNavigate, focus }: { onNavigate: (view: View) => void; focus: boolean }) {
  const { done, later } = useRound();
  const { waiting } = useInbox();
  const messagesLeft = waiting.filter(m => !decisions.some(d => d.id === replyDecisionId(m.id))).length;
  const more = ([
    { count: beyondRound.leads, text: 'more leads at risk', view: 'leads' },
    { count: messagesLeft, text: 'more messages without a reply', view: 'inbox' },
    { count: beyondRound.ads, text: 'more ads to approve', view: 'marketing' },
  ] satisfies { count: number; text: string; view: View }[]).filter(m => m.count > 0);

  return (
    <Card className="animate-rise">
      <div className="flex flex-col items-center pt-4 pb-6 text-center">
        <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 0.1 }}
          className="flex size-14 items-center justify-center rounded-full bg-good-soft text-good-ink">
          <CircleCheck className="size-7" strokeWidth={1.7} />
        </motion.span>
        <StepTitle focus={focus} className="mt-4">{later.length ? 'Almost done for today' : 'Done for today'}</StepTitle>
        <p className="mt-1 max-w-sm text-base text-ink-3">
          {later.length ? `You left ${plural(later.length, 'decision')} for later.` : 'You went through every decision. The next round is ready tomorrow.'}
        </p>
      </div>

      <FigureRow items={[
        { label: 'Decided', value: `${done.length} of ${decisions.length}` },
        { label: 'For later', value: later.length },
        { label: 'Value', value: compactMoney(valueOf(done)) },
      ]} />

      <div className="mt-4 flex flex-wrap gap-2 [&>button]:flex-1">
        {later.length > 0 && <Button variant="primary" icon={Clock} onClick={resumeLater}>Decide {later.length === 1 ? 'it' : 'them'} now</Button>}
        <Button variant={later.length ? 'secondary' : 'primary'} onClick={() => onNavigate('executive')}>Go to the dashboard</Button>
      </div>

      {more.length > 0 && (
        <div className="mt-6">
          <SectionLabel>If you have more time</SectionLabel>
          <ul className="divide-y divide-line rounded-xl border border-line">
            {more.map(m => (
              <li key={m.view}>
                <button type="button" onClick={() => onNavigate(m.view)} className="flex min-h-11 w-full items-center gap-2 px-3.5 py-2.5 text-left transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-panel focus-visible:-outline-offset-2">
                  <span className="flex-1"><span className="font-medium">{m.count}</span> <span className="text-ink-2">{m.text}</span></span>
                  <ArrowRight className="size-3.5 text-ink-3" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4"><Notice>Demo only: nothing was sent, published or changed.</Notice></div>
    </Card>
  );
}

interface DailyRoundProps { onNavigate: (view: View) => void; /** Decision to open first. */ initialId?: string }

export function DailyRound({ onNavigate, initialId }: DailyRoundProps) {
  const { answers, pending, open } = useRound();
  const [picked, setPicked] = useState(initialId);
  const [trail, setTrail] = useState<string[]>([]);
  const [direction, setDirection] = useState<SwipeDirection>(1);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [lead, setLead] = useState<Lead | null>(null);
  const [moved, setMoved] = useState(false);
  const touch = useMediaQuery('(max-width: 767px), (pointer: coarse)');

  const current = open.find(d => d.id === picked) ?? pending[0];

  const answer = (d: Decision, value: Answer) => {
    setDirection(value === 'later' ? -1 : 1);
    setTrail(t => [...t.filter(id => id !== d.id), d.id]);
    setPicked(undefined);
    setMoved(true);
    answerDecision(d.id, value);
  };
  const pick = (id: string) => { setPicked(id); setMoved(true); };
  const undo = (id: string) => { setTrail(t => t.filter(other => other !== id)); undoDecision(id); pick(id); };
  const restart = () => { restartRound(); setTrail([]); setDrafts({}); setPicked(undefined); };

  /** What the counter talks about: first the ones not seen yet, then the ones left for later. */
  const rest = pending.length ? pending : open;
  const last = trail.at(-1);
  const statusOf = (d: Decision) => {
    const given = answers[d.id];
    return given === 'later' ? 'Left for later' : given && d[given].done;
  };

  return (
    <Page title="Daily round"
      description={current
        ? <>{plural(rest.length, 'decision')} left{valueOf(rest) > 0 && `, about ${compactMoney(valueOf(rest))} at stake`}.{touch && !trail.length && ' Swipe right to do it, left for later.'}</>
        : 'Everything that needed you today.'}
      actions={last && current ? <Button icon={Undo2} onClick={() => undo(last)}>Undo</Button> : undefined}>
      <RoundProgress answers={answers} currentId={current?.id} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,720px)_minmax(300px,1fr)] lg:items-start">
        {/* Clips the cards that fly away, with room for their shadow. */}
        <div className="-mx-6 -mb-6 overflow-x-clip px-6 pb-6 max-md:-mx-4 max-md:px-4">
          {current ? (
            <div className="relative">
              {pending.length > 1 && <div aria-hidden className="absolute inset-x-3 top-3 -bottom-2 rounded-card border border-line bg-white shadow-card" />}
              <AnimatePresence mode="popLayout" custom={direction} initial={false}>
                <SwipeCard key={current.id} enabled={touch}
                  right={{ label: current.main.label, icon: Check, onSwipe: () => answer(current, 'main') }}
                  left={{ label: 'Later', icon: Clock, onSwipe: () => answer(current, 'later') }}>
                  <DecisionCard decision={current} focus={moved} onOpenLead={setLead} onAnswer={value => answer(current, value)}
                    draft={drafts[current.id] ?? current.draft?.text ?? ''} onDraft={text => setDrafts(all => ({ ...all, [current.id]: text }))} />
                </SwipeCard>
              </AnimatePresence>
            </div>
          ) : <RoundSummary onNavigate={onNavigate} focus={moved} />}
        </div>

        {/* On phones the list only shows at the end: while deciding, one thing at a time. */}
        <Card className={cn(current && 'max-lg:hidden')}>
          <CardHeader title={current ? 'Today’s list' : 'What you decided'}
            action={!!Object.keys(answers).length && <Button variant="ghost" size="sm" icon={RotateCcw} className="-my-1.5 -mr-2" onClick={restart}>Start over</Button>} />
          <ol className="-mx-2 space-y-0.5">
            {decisions.map(d => {
              const status = statusOf(d);
              return (
                <DecisionRow key={d.id} decision={d} status={status} active={d.id === current?.id} onOpen={open.includes(d) ? () => pick(d.id) : undefined}
                  action={!status ? undefined : answers[d.id] === 'later'
                    ? <Clock aria-hidden className="mr-2 size-4 shrink-0 text-warn" />
                    : <IconButton icon={Undo2} label={`Undo: ${d.name}`} onClick={() => undo(d.id)} />} />
              );
            })}
          </ol>
        </Card>
      </div>

      <AnimatePresence>{lead && <LeadDrawer key={lead.id} lead={lead} onClose={() => setLead(null)} />}</AnimatePresence>
    </Page>
  );
}
