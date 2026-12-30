import { ArrowRight, CarFront, CircleDollarSign, HandCoins, Tag } from 'lucide-react';
import { Tile } from '../components/ui/Avatar';
import { StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import type { Column } from '../components/ui/DataTable';
import { Notice } from '../components/ui/Details';
import { StatStrip } from '../components/ui/StatStrip';
import { demoToast } from '../components/ui/toast';
import { Profit } from '../components/VehicleDrawer';
import { adResults, adSummary, adVerdict, budgetMove } from '../data/adProfit';
import type { AdResult } from '../data/adProfit';
import { compactMoney, counted, money } from '../lib/format';
import { sourceIcon } from '../lib/icons';

const move = budgetMove(adResults);
/** What the campaign that loses money has not spent yet. */
const unspent = move ? move.from.campaign.budget - move.from.campaign.spent : 0;
const costPerSale = (r: AdResult) => (r.costPerSale === null ? 'No sales' : money(r.costPerSale));

const columns: Column<AdResult>[] = [
  {
    header: 'Campaign',
    cell: ({ campaign: c }) => (
      <span className="flex items-center gap-3">
        <Tile icon={sourceIcon(c.platform)} />
        <span><span className="block font-medium text-ink">{c.name}</span><span className="block text-xs text-ink-3">{c.platform}</span></span>
      </span>
    ),
  },
  { header: 'Spent', from: 'md', align: 'right', cell: r => money(r.campaign.spent) },
  { header: 'Leads', from: 'xl', align: 'right', cell: r => r.campaign.leads },
  { header: 'Cost per lead', from: 'md', align: 'right', cell: r => money(r.campaign.cpl) },
  { header: 'Cars sold', align: 'right', cell: r => r.campaign.sales },
  { header: 'Cost per car sold', align: 'right', cell: costPerSale },
  { header: 'Profit after ads', align: 'right', cell: r => <Profit value={r.profit} /> },
  { header: 'Result', from: 'lg', cell: r => <StatusBadge status={adVerdict[r.verdict]} /> },
];

function MoveSide({ label, result: { campaign: c, profit } }: { label: string; result: AdResult }) {
  return (
    <div className="min-w-0 flex-1 rounded-xl border border-line p-3.5">
      <div className="text-xs text-ink-3">{label}</div>
      <div className="mt-0.5 font-medium">{c.name}</div>
      <div className="mt-2 text-xs text-ink-3">{money(c.cpl)} per lead · {counted(c.sales, 'car')} sold · <Profit value={profit} /> after ads</div>
    </div>
  );
}

/** From the ad to the money it left, campaign by campaign. */
export function MarketingProfit() {
  return (
    <>
      <StatStrip stats={[
        { label: 'Ad spend', icon: CircleDollarSign, value: adSummary.spent, format: compactMoney },
        { label: 'Cars sold', icon: CarFront, value: adSummary.sales, hint: 'to leads from ads' },
        { label: 'Cost per car sold', icon: Tag, value: adSummary.costPerSale, format: money },
        { label: 'Profit after ads', icon: HandCoins, value: adSummary.profit, format: money },
      ]} />
      {move && (
        <Card>
          <CardHeader title={`Move the ${money(unspent)} left to a campaign that earns`} subtitle="A cheap lead is not always a good one: look at what the cars leave" />
          <div className="flex items-center gap-3 max-md:flex-col max-md:items-stretch">
            <MoveSide label="Take it from" result={move.from} />
            <ArrowRight className="size-4 shrink-0 self-center text-ink-3 max-md:rotate-90" />
            <MoveSide label="Give it to" result={move.to} />
          </div>
          <Button variant="primary" className="mt-4 max-md:w-full" onClick={() => demoToast(`Move ${money(unspent)} to ${move.to.campaign.name}`)}>Move {money(unspent)}</Button>
        </Card>
      )}
      <DataTable columns={columns} rows={adResults} rowKey={r => r.campaign.id} mobileRow={r => (
        <span className="flex items-center gap-3">
          <span className="min-w-0 flex-1">
            <span className="block font-medium">{r.campaign.name}</span>
            <span className="block text-xs text-ink-3">{r.costPerSale === null ? 'No cars sold yet' : `${counted(r.campaign.sales, 'car')} sold · ${money(r.costPerSale)} each in ads`}</span>
          </span>
          <span className="flex flex-col items-end gap-1"><Profit value={r.profit} /><StatusBadge status={adVerdict[r.verdict]} /></span>
        </span>
      )} />
      <Notice>Sample data: cars sold and profit per campaign are not real yet. They come from matching the sales in CDK with the leads of each ad.</Notice>
    </>
  );
}
