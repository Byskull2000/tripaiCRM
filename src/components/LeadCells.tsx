import { createElement } from 'react';
import { Avatar } from './ui/Avatar';
import { StatusBadge } from './ui/Badge';
import { healthMeta, isOpen, leadHealth, quietDays } from '../data/insights';
import type { Lead } from '../data/mockData';
import { agoLabel, compactMoney } from '../lib/format';
import { sourceIcon } from '../lib/icons';

export function LeadSource({ source }: { source: string }) {
  return <span className="inline-flex items-center gap-1.5">{createElement(sourceIcon(source), { className: 'size-3.5 text-ink-3' })}{source}</span>;
}

/** Days without contact, as a colored label. Closed leads only show the date. */
export function LeadHealth({ lead }: { lead: Lead }) {
  if (!isOpen(lead)) return <span className="text-ink-3">{agoLabel(lead.lastContact)}</span>;
  return <StatusBadge status={healthMeta[leadHealth(lead)]} note={`${quietDays(lead)}d`} />;
}

/** Compact version of a lead for phones. */
export function LeadRow({ lead }: { lead: Lead }) {
  return (
    <span className="flex items-center gap-3">
      <Avatar name={lead.customerName} />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{lead.customerName}</span>
        <span className="block text-xs text-ink-3">{lead.vehicleInterest} · {compactMoney(lead.budget)}</span>
      </span>
      <LeadHealth lead={lead} />
    </span>
  );
}
