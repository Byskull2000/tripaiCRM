import type { ReactNode } from 'react';
import { CarFront, Megaphone, ShoppingCart } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { CardButton } from './ui/Card';
import { Avatar, Tile } from './ui/Avatar';
import type { Decision } from '../data/round';
import { cn } from '../lib/cn';
import { money } from '../lib/format';

const icons: Partial<Record<Decision['kind'], LucideIcon>> = { car: CarFront, buy: ShoppingCart, ad: Megaphone };

/** The customer, or an icon for a car or an ad. */
export function DecisionMedia({ decision: d }: { decision: Decision }) {
  return d.lead ? <Avatar name={d.lead.customerName} /> : <Tile icon={icons[d.kind]} />;
}

interface DecisionRowProps {
  decision: Decision;
  /** Replaces the reason once there is an answer. */
  status?: ReactNode;
  active?: boolean;
  /** Leave it out when the decision cannot be opened. */
  onOpen?: () => void;
  action?: ReactNode;
}

/** One decision of the daily round, in a list. */
export function DecisionRow({ decision: d, status, active, onOpen, action }: DecisionRowProps) {
  return (
    <li aria-current={active ? 'step' : undefined} className={cn('relative flex items-center gap-3 rounded-xl p-2 transition-colors', active && 'bg-panel', onOpen && 'hover:bg-panel')}>
      <span className="flex w-9 shrink-0 justify-center"><DecisionMedia decision={d} /></span>
      <div className="min-w-0 flex-1">
        {onOpen ? <CardButton onClick={onOpen} className="block font-medium">{d.name}</CardButton> : <div className="font-medium">{d.name}</div>}
        <div className="text-xs text-ink-3">{status ?? <>{d.reason}{d.value !== undefined && ` · ${money(d.value)}`}</>}</div>
      </div>
      {action}
    </li>
  );
}
