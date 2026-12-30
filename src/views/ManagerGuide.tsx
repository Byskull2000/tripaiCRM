import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, ChevronDown, ListChecks, Mail, PartyPopper, Phone, ShieldCheck, Smartphone, Zap } from 'lucide-react';
import { currentUser, navItem } from '../components/navigation';
import type { View } from '../components/navigation';
import { Tile } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Notice } from '../components/ui/Details';
import { Meter } from '../components/ui/Meter';
import { Page } from '../components/ui/Page';
import { dailyTasks, guideSections, mobileTips } from '../data/guide';
import { allIntegrations } from '../data/integrations';
import { leads, salespeople, vehicles } from '../data/mockData';
import { cn } from '../lib/cn';

const priorityTone = { High: 'bad', Medium: 'warn', Low: 'neutral' } as const;

const contacts = [
  { icon: Phone, label: 'TripAI support', value: '+1 (800) TRIPAI-1', hint: 'Available 24/7' },
  { icon: Mail, label: 'Email support', value: 'support@tripai.com', hint: 'Reply within 2 hours' },
  { icon: ShieldCheck, label: 'Leadership', value: 'MEI Group HQ', hint: 'Escalate critical issues' },
  { icon: Zap, label: 'NEO CONNECT support', value: 'neo@meigroup.com', hint: 'CRM issues and sync errors' },
];

export function ManagerGuide({ onNavigate }: { onNavigate: (view: View) => void }) {
  const [done, setDone] = useState<number[]>([]);
  const [open, setOpen] = useState<View | null>('executive');

  const toggle = (id: number) => setDone(d => (d.includes(id) ? d.filter(t => t !== id) : [...d, id]));

  return (
    <Page title="Guide" description={`${currentUser.firstName}, you can see ${salespeople.length} salespeople, ${vehicles.length} vehicles, ${leads.length} leads and ${allIntegrations.length} connected systems.`}>
      <div className="grid items-start gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Card>
          <CardHeader icon={ListChecks} title="Daily checklist" subtitle="Ten minutes every morning" action={<span className="text-xs text-ink-3 tabular-nums">{done.length} of {dailyTasks.length}</span>} />
          <Meter value={(done.length / dailyTasks.length) * 100} />
          <ul className="mt-3 -mb-2">
            {dailyTasks.map(t => {
              const checked = done.includes(t.id);
              return (
                <li key={t.id} className="flex items-center gap-2 border-b border-line last:border-0">
                  <button type="button" role="checkbox" aria-checked={checked} onClick={() => toggle(t.id)} className="group flex min-h-11 flex-1 items-center gap-3 py-2 text-left">
                    <span className={cn('flex size-4.5 shrink-0 items-center justify-center rounded-md transition-colors', checked ? 'bg-accent text-white' : 'ring-1 ring-line-strong ring-inset group-hover:ring-ink-3')}>
                      {checked && <Check className="size-3" strokeWidth={3} />}
                    </span>
                    <span className={cn('transition-colors', checked && 'text-ink-3 line-through')}>{t.task}</span>
                  </button>
                  <Badge tone={priorityTone[t.priority]} className="max-md:hidden">{t.priority}</Badge>
                  <Button variant="ghost" size="sm" onClick={() => onNavigate(t.view)} aria-label={`Open ${navItem(t.view).label}`}><ArrowRight className="size-3.5" /></Button>
                </li>
              );
            })}
          </ul>
          {done.length === dailyTasks.length && <div className="mt-4 animate-rise"><Notice tone="good" icon={PartyPopper}>All done for today. Great work, {currentUser.firstName}.</Notice></div>}
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader icon={Smartphone} title="On your phone" />
            <ol className="space-y-3">
              {mobileTips.map((tip, i) => (
                <li key={tip} className="flex gap-3 text-ink-2">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-accent-soft text-2xs font-medium text-accent-ink">{i + 1}</span>{tip}
                </li>
              ))}
            </ol>
          </Card>
          <Card>
            <CardHeader title="Support" />
            <ul className="space-y-3.5">
              {contacts.map(c => (
                <li key={c.label} className="flex items-center gap-3">
                  <Tile icon={c.icon} />
                  <div className="min-w-0">
                    <div className="text-xs text-ink-3">{c.label} · {c.hint}</div>
                    <div className="truncate font-medium">{c.value}</div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <Card flush className="overflow-hidden">
        <CardHeader title="What each screen is for" inset />
        <div className="divide-y divide-line border-t border-line">
          {guideSections.map(s => {
            const item = navItem(s.view);
            const expanded = open === s.view;
            return (
              <section key={s.view}>
                <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : s.view)} className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-panel focus-visible:-outline-offset-2 max-md:px-4">
                  <Tile icon={item.icon} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{item.label}</span>
                    <span className="block text-xs text-ink-3">{s.summary}</span>
                  </span>
                  <ChevronDown className={cn('size-4 shrink-0 text-ink-3 transition-transform duration-200', expanded && 'rotate-180')} />
                </button>
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                      <div className="pr-5 pb-4 pl-17">
                        <ul className="mb-3 list-disc space-y-1.5 pl-4 text-ink-2 marker:text-ink-3">{s.tips.map(tip => <li key={tip}>{tip}</li>)}</ul>
                        <Button size="sm" onClick={() => onNavigate(s.view)}>Open {item.label}</Button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            );
          })}
        </div>
      </Card>
    </Page>
  );
}
