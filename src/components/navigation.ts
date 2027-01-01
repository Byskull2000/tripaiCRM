import {
  BookOpen, CalendarDays, CarFront, ChartNoAxesColumn, Inbox, LayoutDashboard, ListChecks, Megaphone, MonitorCheck, Plug, Sparkles,
  Target, UserCog, UsersRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { appointments, leads, localDate, messages, vehicles } from '../data/mockData';

export type View =
  | 'executive'
  | 'round'
  | 'salesperson'
  | 'inventory'
  | 'marketing'
  | 'inbox'
  | 'leads'
  | 'appointments'
  | 'ai-assistant'
  | 'team-performance'
  | 'integrations'
  | 'manager-guide'
  | 'activtrak'
  | 'users';

export interface NavItem {
  id: View;
  label: string;
  /** For the phone bottom bar, when the label does not fit. */
  shortLabel?: string;
  icon: LucideIcon;
  /** Fixed number next to the label; useNavCount() adds the ones that change. */
  count?: number;
  /** The count is something to act on, so it is highlighted. */
  alert?: boolean;
}

export interface NavGroup { label: string; items: NavItem[] }

export const navGroups: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { id: 'executive', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
      { id: 'round', label: 'Daily round', shortLabel: 'Round', icon: ListChecks, alert: true },
      { id: 'ai-assistant', label: 'Assistant', icon: Sparkles },
    ],
  },
  {
    label: 'Sales',
    items: [
      { id: 'leads', label: 'Leads', icon: Target, count: leads.length },
      { id: 'inbox', label: 'Inbox', icon: Inbox, count: messages.filter(m => !m.read).length, alert: true },
      { id: 'appointments', label: 'Appointments', shortLabel: 'Calendar', icon: CalendarDays, count: appointments.filter(a => a.date === localDate()).length },
      { id: 'inventory', label: 'Inventory', icon: CarFront, count: vehicles.length },
      { id: 'marketing', label: 'Marketing', icon: Megaphone },
    ],
  },
  {
    label: 'Team',
    items: [
      { id: 'salesperson', label: 'Salespeople', icon: UsersRound },
      { id: 'team-performance', label: 'Performance', icon: ChartNoAxesColumn },
      { id: 'activtrak', label: 'Activity', icon: MonitorCheck },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { id: 'integrations', label: 'Integrations', icon: Plug },
      { id: 'users', label: 'Users', icon: UserCog },
      { id: 'manager-guide', label: 'Guide', icon: BookOpen },
    ],
  },
];

export const navItems: NavItem[] = navGroups.flatMap(g => g.items);
export const navItem = (view: View): NavItem => navItems.find(n => n.id === view)!;
export const navGroupOf = (view: View): NavGroup => navGroups.find(g => g.items.some(i => i.id === view))!;

export const homeView: View = 'executive';

/** Tabs inside a screen. In the address they take the same place as a search or a decision id. */
const sections: Partial<Record<View, readonly string[]>> = {
  inventory: ['stock', 'profit', 'demand'],
  marketing: ['campaigns', 'profit', 'facebook', 'create'],
  'team-performance': ['sales', 'response'],
};
export const isSection = (view: View, param = '') => !!sections[view]?.includes(param);

export interface Route {
  view: View;
  /** Tab, search text or decision to open. */
  param?: string;
  /** Filters the screen opens with. */
  query?: Record<string, string>;
}

export const routePath = ({ view, param, query }: Route) =>
  (param ? `${view}/${encodeURIComponent(param)}` : view) + (query ? `?${new URLSearchParams(query)}` : '');

export function parseRoute(path: string): Route {
  const [id, param] = path.split('?')[0].split('/');
  const view = navItems.find(n => n.id === id)?.id ?? homeView;
  if (!param) return { view };
  try {
    return { view, param: decodeURIComponent(param) };
  } catch {
    return { view }; // A hand-typed address with a stray "%".
  }
}

/** The most important screens, shown in the phone bottom bar. */
export const mobileNavItems: NavItem[] = (['executive', 'round', 'leads', 'inbox', 'appointments'] as View[]).map(navItem);

/** The signed-in user. The demo has a single one. */
export const currentUser = { name: 'Jose Gonzalez', firstName: 'Jose', role: 'Day-to-Day Manager', company: 'MEI Group' };
