import { LeadHealth, LeadSource } from './LeadCells';
import { Avatar } from './ui/Avatar';
import { StatusBadge } from './ui/Badge';
import type { Column } from './ui/DataTable';
import { ScoreBar } from './ui/Meter';
import type { Lead } from '../data/mockData';
import { compactMoney } from '../lib/format';
import { leadStatus } from '../lib/status';

/** Columns shared by every table of leads; each screen picks the ones it needs. */
export const leadColumns = {
  customer: {
    header: 'Customer',
    cell: l => (
      <span className="flex items-center gap-3">
        <Avatar name={l.customerName} />
        <span>
          <span className="block font-medium text-ink">{l.customerName}</span>
          <span className="block text-xs text-ink-3">{l.vehicleInterest}</span>
        </span>
      </span>
    ),
  },
  source: { header: 'Source', from: 'lg', cell: l => <LeadSource source={l.source} /> },
  owner: { header: 'Assigned to', from: 'md', cell: l => l.assignedTo },
  score: { header: 'Score', cell: l => <ScoreBar score={l.score} /> },
  stage: { header: 'Stage', cell: l => <StatusBadge status={leadStatus[l.status]} /> },
  health: { header: 'Last contact', cell: l => <LeadHealth lead={l} /> },
  budget: { header: 'Budget', align: 'right', cell: l => <span className="font-medium text-ink">{compactMoney(l.budget)}</span> },
} satisfies Record<string, Column<Lead>>;
