import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Check, CircleCheck, CircleOff, Plug, RefreshCw, Settings2, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Badge, StatusBadge, Tag } from '../components/ui/Badge';
import { Tile } from '../components/ui/Avatar';
import { Button, IconButton } from '../components/ui/Button';
import { Card, CardButton } from '../components/ui/Card';
import { DetailList, FigureRow, Notice, SectionLabel } from '../components/ui/Details';
import { Drawer } from '../components/ui/Overlay';
import { Page } from '../components/ui/Page';
import { StatStrip } from '../components/ui/StatStrip';
import { demoToast } from '../components/ui/toast';
import { allIntegrations, coreIntegrations, wholesaleIntegrations } from '../data/integrations';
import type { Integration } from '../data/integrations';
import { AmazonLogo, GoogleLogo, InstagramLogo, MetaLogo } from '../lib/brandIcons';
import type { StatusMeta } from '../lib/status';

const statusMeta: Record<Integration['status'], StatusMeta> = {
  connected: { label: 'Connected', tone: 'good' },
  syncing: { label: 'Syncing', tone: 'warn' },
  disconnected: { label: 'Disconnected', tone: 'bad' },
};
/** Systems without a logo here show their initial. */
const logos: Partial<Record<string, LucideIcon>> = { meta: MetaLogo, google: GoogleLogo, amazon: AmazonLogo, insta: InstagramLogo };
const countOf = (s: Integration['status']) => allIntegrations.filter(i => i.status === s).length;
const neo = coreIntegrations.find(i => i.id === 'neo')!;

const groups = [
  { title: 'Core systems', hint: 'What the sales team works with every day.', items: coreIntegrations.filter(i => i !== neo) },
  { title: 'Wholesale and pricing', hint: 'Market prices for trade-ins, competitor listings and auctions.', items: wholesaleIntegrations },
];

export function IntegrationCenter() {
  const [selected, setSelected] = useState<Integration | null>(null);
  const [syncing, setSyncing] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const sync = (id: string) => {
    clearTimeout(timer.current);
    setSyncing(id);
    timer.current = setTimeout(() => {
      setSyncing(null);
      demoToast('Sync simulation completed');
    }, 1800);
  };

  const pending = allIntegrations.filter(i => i.status === 'disconnected').map(i => i.name).join(', ');

  return (
    <Page title="Integrations" description={`Demo statuses: ${countOf('connected')} of ${allIntegrations.length} systems are shown as connected. ${pending} is shown as disconnected.`}>
      <Notice title="Demo data">Connection statuses, last sync times and figures are simulated. No live connection is verified.</Notice>
      <StatStrip stats={[
        { label: 'Total', icon: Plug, value: allIntegrations.length },
        { label: 'Connected', icon: CircleCheck, value: countOf('connected') },
        { label: 'Syncing', icon: RefreshCw, value: countOf('syncing') },
        { label: 'Disconnected', icon: CircleOff, value: countOf('disconnected') },
      ]} />

      <Card interactive className="flex flex-wrap items-center gap-x-6 gap-y-4 max-md:items-start max-md:gap-x-4">
        <Tile icon={Zap} size="lg" tone="ink" />
        <div className="min-w-50 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <CardButton onClick={() => setSelected(neo)} className="text-lg font-semibold">{neo.name}</CardButton>
            <StatusBadge status={statusMeta[neo.status]} /><Badge>Main CRM</Badge>
          </div>
          <p className="mt-1 max-w-[70ch] text-ink-2">The proposed integration sends lead data to NEO CONNECT, where routing, follow-ups and customer tracking can take place.</p>
        </div>
        <div className="w-80 max-md:w-full"><FigureRow items={neo.stats.slice(0, 3)} /></div>
      </Card>

      {groups.map(g => (
        <section key={g.title}>
          <h2 className="text-lg font-semibold">{g.title}</h2>
          <p className="mb-3 text-ink-3">{g.hint}</p>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-4">
            {g.items.map(i => (
              <Card key={i.id} interactive className="flex flex-col">
                <div className="flex items-start gap-3">
                  <Tile icon={logos[i.id]} letter={i.name[0]} />
                  <div className="min-w-0 flex-1">
                    <CardButton onClick={() => setSelected(i)} className="block font-medium">{i.name}</CardButton>
                    <div className="text-xs text-ink-3">{i.dataPoints}</div>
                  </div>
                  <StatusBadge status={statusMeta[i.status]} />
                </div>
                <p className="mt-3 mb-4 line-clamp-2 flex-1 text-xs text-ink-2">{i.description}</p>
                <div className="flex items-center justify-between border-t border-line pt-2 text-xs text-ink-3">
                  <span>{i.lastSync === 'Never' ? 'Never synced' : i.status === 'syncing' ? 'Sync in progress' : `Synced ${i.lastSync.toLowerCase()}`}</span>
                  <span className="relative z-10 -mr-2">
                    <IconButton icon={RefreshCw} label={`Sync ${i.name}`} spinning={syncing === i.id || i.status === 'syncing'} disabled={i.status === 'disconnected'} onClick={() => sync(i.id)} />
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </section>
      ))}

      <AnimatePresence>
        {selected && (
          <Drawer key={selected.id} title={selected.name} subtitle={selected.dataPoints} media={<Tile icon={logos[selected.id]} letter={selected.name[0]} size="lg" />} onClose={() => setSelected(null)}
            footer={selected.status === 'disconnected'
              ? <Button variant="primary" icon={Plug} onClick={() => demoToast(`Connect ${selected.name}`)}>Connect</Button>
              : <Button icon={Settings2} onClick={() => demoToast(`Configure ${selected.name}`)}>Configure</Button>}>
            <Notice title="Demo data">Connection status, last sync and figures are simulated.</Notice>
            <p className="text-ink-2">{selected.description}</p>
            <div>
              <SectionLabel>Details</SectionLabel>
              <DetailList items={[
                { label: 'Connection', value: <StatusBadge status={statusMeta[selected.status]} /> },
                { label: 'Last sync', value: selected.lastSync },
                ...selected.stats,
              ]} />
            </div>
            <div>
              <SectionLabel>Features</SectionLabel>
              <div className="flex flex-wrap gap-1.5">{selected.features.map(f => <Tag key={f}><Check className="mr-1 size-3 text-good" />{f}</Tag>)}</div>
            </div>
          </Drawer>
        )}
      </AnimatePresence>
    </Page>
  );
}
