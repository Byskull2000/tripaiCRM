import { useState } from 'react';
import { CarFront, CircleDollarSign, Eye, LayoutGrid, MousePointerClick, Pause, Play, Plus, Rocket, Settings2, Target, ThumbsUp } from 'lucide-react';
import { Tile } from '../components/ui/Avatar';
import { Badge, StatusBadge } from '../components/ui/Badge';
import { Button, IconButton } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import type { Column } from '../components/ui/DataTable';
import { FigureRow } from '../components/ui/Details';
import { Field, Input } from '../components/ui/Field';
import { Meter } from '../components/ui/Meter';
import { Count, Page, Toolbar } from '../components/ui/Page';
import { Segmented } from '../components/ui/Segmented';
import { StatStrip } from '../components/ui/StatStrip';
import { demoToast } from '../components/ui/toast';
import { adQueue } from '../data/insights';
import { campaigns, facebookCampaigns } from '../data/marketing';
import type { Campaign } from '../data/marketing';
import { cn } from '../lib/cn';
import { compact, compactMoney, money, shortDate } from '../lib/format';
import { sourceIcon } from '../lib/icons';
import type { StatusMeta } from '../lib/status';

const statusMeta: Record<Campaign['status'], StatusMeta> = {
  active: { label: 'Active', tone: 'good' },
  paused: { label: 'Paused', tone: 'warn' },
  draft: { label: 'Draft', tone: 'neutral' },
  completed: { label: 'Completed', tone: 'neutral' },
};

const platforms = [...new Set(campaigns.map(c => c.platform))];
const total = <T,>(rows: T[], pick: (row: T) => number) => rows.reduce((s, r) => s + pick(r), 0);

/** From these shares of the budget the bar turns amber, then red. */
const budgetTone = (pct: number) => (pct > 90 ? 'bad' : pct > 70 ? 'warn' : 'good');

const fb = {
  impressions: total(facebookCampaigns, c => c.impressions),
  reach: total(facebookCampaigns, c => c.reach),
  clicks: total(facebookCampaigns, c => c.clicks),
  leads: total(facebookCampaigns, c => c.leads),
  spend: total(facebookCampaigns, c => c.spend),
};

const adPreviews = [
  { vehicle: '2025 Toyota RAV4 XLE', price: '$37,400', features: 'Heated Seats · Sunroof · Apple CarPlay', cta: 'Get your price', live: true },
  { vehicle: '2025 Ford F-150 XLT', price: '$42,100', features: 'Tow Package · 360 Camera · Remote Start', cta: 'Book a test drive', live: true },
  { vehicle: '2024 BMW X5 xDrive40i', price: '$67,500', features: 'Luxury · Premium Audio · Heads-Up Display', cta: 'Learn more', live: false },
];

type FacebookCampaign = (typeof facebookCampaigns)[number];
const facebookColumns: Column<FacebookCampaign>[] = [
  { header: 'Campaign', cell: c => <span className="font-medium text-ink">{c.name}</span> },
  { header: 'Objective', from: 'xl', cell: c => c.objective },
  { header: 'Status', cell: c => <StatusBadge status={statusMeta[c.status as Campaign['status']]} /> },
  { header: 'Impressions', from: 'md', align: 'right', cell: c => compact(c.impressions) },
  { header: 'Reach', from: 'xl', align: 'right', cell: c => compact(c.reach) },
  { header: 'Clicks', from: 'lg', align: 'right', cell: c => compact(c.clicks) },
  { header: 'CTR', align: 'right', cell: c => `${c.ctr.toFixed(2)}%` },
  { header: 'Leads', align: 'right', cell: c => c.leads },
  { header: 'Cost per lead', align: 'right', cell: c => <span className={cn(c.cpl > 130 && 'font-medium text-bad-ink')}>{c.cpl ? money(c.cpl) : '–'}</span> },
  { header: 'Spend', align: 'right', cell: c => <span className="font-medium text-ink">{money(c.spend)}</span> },
];

function CampaignCard({ campaign: c }: { campaign: Campaign }) {
  const pct = Math.round((c.spent / c.budget) * 100);
  return (
    <Card>
      <div className="flex items-start gap-3">
        <Tile icon={sourceIcon(c.platform)} />
        <div className="min-w-0 flex-1">
          <h2 className="font-medium">{c.name}</h2>
          <p className="text-xs text-ink-3">{c.platform} · Since {shortDate(c.startDate)}</p>
        </div>
        <StatusBadge status={statusMeta[c.status]} />
      </div>
      <div className="mt-4 mb-1.5 flex justify-between text-xs">
        <span><span className="font-medium">{money(c.spent)}</span> <span className="text-ink-3">of {money(c.budget)}</span></span>
        <span className="text-ink-3 tabular-nums">{pct}%</span>
      </div>
      <Meter value={pct} tone={budgetTone(pct)} />
      <div className="mt-4">
        <FigureRow items={[
          { label: 'Views', value: compact(c.impressions) },
          { label: 'Clicks', value: compact(c.clicks) },
          { label: 'CTR', value: `${((c.clicks / c.impressions) * 100).toFixed(1)}%` },
          { label: 'Leads', value: c.leads },
        ]} />
      </div>
      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="text-ink-3">Cost per lead <span className="font-medium text-ink">{money(c.cpl)}</span></span>
        <span className="-mr-2 -mb-2 flex">
          {c.status === 'active' && <IconButton icon={Pause} label={`Pause ${c.name}`} onClick={() => demoToast('Campaign paused')} />}
          {c.status === 'paused' && <IconButton icon={Play} label={`Resume ${c.name}`} onClick={() => demoToast('Campaign resumed')} />}
          <IconButton icon={Settings2} label={`Settings of ${c.name}`} onClick={() => demoToast('Campaign settings')} />
        </span>
      </div>
    </Card>
  );
}

function FacebookTab() {
  return (
    <>
      <StatStrip stats={[
        { label: 'Impressions', value: fb.impressions, format: compact },
        { label: 'Reach', value: fb.reach, format: compact },
        { label: 'Clicks', value: fb.clicks, format: compact },
        { label: 'CTR', value: `${((fb.clicks / fb.impressions) * 100).toFixed(2)}%` },
        { label: 'Leads', value: fb.leads },
        { label: 'Cost per lead', value: Math.round(fb.spend / Math.max(fb.leads, 1)), format: money },
      ]} />
      <Card>
        <CardHeader title="Ads on Facebook" subtitle="How customers see them" />
        <div className="grid gap-4 md:grid-cols-3">
          {adPreviews.map(ad => (
            <article key={ad.vehicle} className="flex flex-col overflow-hidden rounded-xl border border-line">
              <div className="flex h-32 shrink-0 items-center justify-center bg-panel"><CarFront className="size-11 text-line-strong" strokeWidth={1.2} /></div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-medium">{ad.vehicle}</h3>
                  <Badge tone={ad.live ? 'good' : 'warn'} dot>{ad.live ? 'Live' : 'In review'}</Badge>
                </div>
                <div className="mt-1 text-lg font-semibold">{ad.price}</div>
                <p className="mt-1 mb-3 text-xs text-ink-3">{ad.features}</p>
                {/* Part of the ad picture, not a control. */}
                <div aria-hidden className="mt-auto rounded-control bg-sunken py-2 text-center text-xs font-medium">{ad.cta}</div>
              </div>
            </article>
          ))}
        </div>
      </Card>
      <Card flush className="overflow-hidden">
        <CardHeader title="Campaign performance" inset />
        <DataTable bare columns={facebookColumns} rows={facebookCampaigns} rowKey={c => c.id} mobileRow={c => (
          <span className="flex items-center justify-between gap-3">
            <span className="min-w-0"><span className="block font-medium">{c.name}</span><span className="block text-xs text-ink-3">{money(c.spend)} · {c.leads} leads</span></span>
            <StatusBadge status={statusMeta[c.status as Campaign['status']]} />
          </span>
        )} />
      </Card>
    </>
  );
}

function CreateTab() {
  return (
    <Card className="w-full max-w-150">
      <CardHeader icon={Rocket} title="New campaign" subtitle="It goes to review before it is published" />
      <form className="space-y-4" onSubmit={e => { e.preventDefault(); demoToast('Launch campaign'); }}>
        <Field label="Campaign name"><Input placeholder="Summer SUV Clearance" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Daily budget ($)"><Input type="number" min={1} placeholder="500" /></Field>
          <Field label="Target region"><Input placeholder="Northeast US" /></Field>
        </div>
        <Field label="Vehicles"><Input placeholder="Toyota RAV4, Honda CR-V" /></Field>
        <fieldset>
          <legend className="mb-1.5 text-xs font-medium text-ink-2">Platforms</legend>
          <div className="flex flex-wrap gap-2">
            {platforms.map(p => {
              const Icon = sourceIcon(p);
              return (
                <label key={p} className="flex h-9 cursor-pointer items-center gap-2 rounded-control px-3 text-xs font-medium ring-1 ring-line-strong transition-colors ring-inset hover:bg-panel has-checked:bg-accent-soft has-checked:text-accent-ink has-checked:ring-accent has-focus-visible:outline-2 has-focus-visible:outline-accent max-md:h-11">
                  <input type="checkbox" className="sr-only" /><Icon className="size-3.5" />{p}
                </label>
              );
            })}
          </div>
        </fieldset>
        <Button type="submit" variant="primary" icon={Rocket}>Launch campaign</Button>
      </form>
    </Card>
  );
}

export function MarketingCenter() {
  const [tab, setTab] = useState<'campaigns' | 'facebook' | 'create'>('campaigns');
  const [platform, setPlatform] = useState('all');
  const filtered = campaigns.filter(c => platform === 'all' || c.platform === platform);

  return (
    <Page
      title="Marketing"
      description={`${campaigns.filter(c => c.status === 'active').length} campaigns are running. ${adQueue.waiting} ads are waiting for your approval.`}
      actions={<Button variant="primary" icon={Plus} onClick={() => setTab('create')}>New campaign</Button>}
    >
      <Segmented label="Section" value={tab} onChange={setTab} className="self-start" options={[
        { value: 'campaigns', label: 'All campaigns', icon: LayoutGrid },
        { value: 'facebook', label: 'Facebook', icon: ThumbsUp },
        { value: 'create', label: 'Create', icon: Plus },
      ]} />

      {tab === 'campaigns' && (
        <>
          <StatStrip stats={[
            { label: 'Ad spend', icon: CircleDollarSign, value: total(campaigns, c => c.spent), format: compactMoney },
            { label: 'Impressions', icon: Eye, value: total(campaigns, c => c.impressions), format: compact },
            { label: 'Clicks', icon: MousePointerClick, value: total(campaigns, c => c.clicks), format: compact },
            { label: 'Leads generated', icon: Target, value: total(campaigns, c => c.leads) },
          ]} />
          <Toolbar end={<Count value={filtered.length} one="campaign" />}>
            <Segmented label="Platform" value={platform} onChange={setPlatform}
              options={[{ value: 'all', label: 'All platforms' }, ...platforms.map(p => ({ value: p, label: p, icon: sourceIcon(p) }))]} />
          </Toolbar>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4">
            {filtered.map(c => <CampaignCard key={c.id} campaign={c} />)}
          </div>
        </>
      )}
      {tab === 'facebook' && <FacebookTab />}
      {tab === 'create' && <CreateTab />}
    </Page>
  );
}
