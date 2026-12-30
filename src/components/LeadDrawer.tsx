import { Mail, MessageSquare, Phone } from 'lucide-react';
import { LeadSource } from './LeadCells';
import { Avatar } from './ui/Avatar';
import { StatusBadge } from './ui/Badge';
import { Button } from './ui/Button';
import { DetailList, FigureRow, SectionLabel } from './ui/Details';
import { ScoreRing } from './ui/Meter';
import { Drawer } from './ui/Overlay';
import { demoToast } from './ui/toast';
import { healthMeta, isOpen, leadHealth, nextStep, quietDays } from '../data/insights';
import type { Lead } from '../data/mockData';
import { cn } from '../lib/cn';
import { money, shortDate } from '../lib/format';
import { leadStatus } from '../lib/status';
import { toneSoft } from '../lib/tone';

const contact = [
  { label: 'Call', icon: Phone },
  { label: 'Email', icon: Mail },
  { label: 'SMS', icon: MessageSquare },
];

/** Everything about one lead, with the reason it needs attention on top. */
export function LeadDrawer({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const quiet = quietDays(lead);
  const health = healthMeta[leadHealth(lead)];

  return (
    <Drawer
      title={lead.customerName}
      subtitle={lead.vehicleInterest}
      media={<Avatar name={lead.customerName} size="lg" />}
      onClose={onClose}
      footer={contact.map((c, i) => (
        <Button key={c.label} variant={i === 0 ? 'primary' : 'secondary'} icon={c.icon} onClick={() => demoToast(`${c.label} ${lead.customerName}`)}>{c.label}</Button>
      ))}
    >
      <FigureRow items={[
        { label: 'Budget', value: money(lead.budget) },
        { label: 'Stage', value: leadStatus[lead.status].label },
        { label: 'Assigned to', value: lead.assignedTo },
      ]} />

      <div className={cn('flex items-center gap-4 rounded-xl p-4', isOpen(lead) ? toneSoft[health.tone] : 'bg-panel')}>
        <ScoreRing score={lead.score} />
        <div>
          <div className="font-medium">{isOpen(lead) ? (quiet === 0 ? 'Contacted today' : `No contact for ${quiet} ${quiet === 1 ? 'day' : 'days'}`) : `This lead was ${lead.status}`}</div>
          <div className="text-xs">Lead score {lead.score} of 100. Next step: {nextStep[lead.status].toLowerCase()}.</div>
        </div>
      </div>

      <div>
        <SectionLabel>Details</SectionLabel>
        <DetailList items={[
          { label: 'Stage', value: <StatusBadge status={leadStatus[lead.status]} /> },
          { label: 'Source', value: <LeadSource source={lead.source} /> },
          { label: 'Email', value: lead.email },
          { label: 'Phone', value: lead.phone },
          { label: 'Created', value: shortDate(lead.createdAt) },
          { label: 'Last contact', value: shortDate(lead.lastContact) },
        ]} />
      </div>

      <div>
        <SectionLabel>Notes</SectionLabel>
        <p className="text-ink-2">{lead.notes}</p>
      </div>
    </Drawer>
  );
}
