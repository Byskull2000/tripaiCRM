import { useMemo, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { CarFront, CornerDownLeft, Search } from 'lucide-react';
import { cn } from '../lib/cn';
import { compactMoney } from '../lib/format';
import { leads, salespeople, vehicles } from '../data/mockData';
import { navItems } from './navigation';
import type { View } from './navigation';
import { Avatar, Tile } from './ui/Avatar';
import { Overlay } from './ui/Overlay';

interface Result { id: string; group: string; title: string; hint?: string; media: ReactNode; view: View; query?: string }

const LIMIT = 4;

function search(text: string): Result[] {
  const q = text.trim().toLowerCase();
  const match = (...fields: string[]) => fields.join(' ').toLowerCase().includes(q);
  const screens: Result[] = navItems.filter(n => match(n.label))
    .map(n => ({ id: n.id, group: 'Go to', title: n.label, media: <Tile icon={n.icon} />, view: n.id }));
  if (!q) return screens;
  return [
    ...leads.filter(l => match(l.customerName, l.vehicleInterest)).slice(0, LIMIT)
      .map((l): Result => ({ id: l.id, group: 'Leads', title: l.customerName, hint: `${l.vehicleInterest} · ${compactMoney(l.budget)}`, media: <Avatar name={l.customerName} />, view: 'leads', query: l.customerName })),
    ...salespeople.filter(s => match(s.name)).slice(0, LIMIT)
      .map((s): Result => ({ id: s.id, group: 'Salespeople', title: s.name, hint: `${s.region} · ${s.salesMTD} sold this month`, media: <Avatar name={s.name} />, view: 'salesperson', query: s.name })),
    ...vehicles.filter(v => match(String(v.year), v.make, v.model, v.color, v.vin)).slice(0, LIMIT)
      .map((v): Result => ({ id: v.id, group: 'Vehicles', title: `${v.year} ${v.make} ${v.model} ${v.trim}`, hint: `${v.color} · ${compactMoney(v.price)}`, media: <Tile icon={CarFront} />, view: 'inventory', query: v.vin })),
    ...screens,
  ];
}

interface CommandPaletteProps { onClose: () => void; onSelect: (view: View, query?: string) => void }

/** Global search (Ctrl/⌘ K): jumps to a screen, or to a lead, salesperson or vehicle. */
export function CommandPalette({ onClose, onSelect }: CommandPaletteProps) {
  const [text, setText] = useState('');
  const [active, setActive] = useState(0);
  const results = useMemo(() => search(text), [text]);

  const choose = (r: Result | undefined) => { if (r) { onSelect(r.view, r.query); onClose(); } };

  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (step && results.length) {
      e.preventDefault();
      const next = (active + step + results.length) % results.length;
      setActive(next);
      document.getElementById(`result-${next}`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(results[active]);
    }
  };

  return (
    <Overlay label="Search" onClose={onClose} layout="justify-center p-4 md:pt-[14vh]" hidden={{ opacity: 0, scale: 0.98, y: -8 }}
      panel="h-fit max-h-[min(480px,100%)] w-full max-w-140 overflow-hidden rounded-card">
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search className="size-4 shrink-0 text-ink-3" />
        <input data-autofocus value={text} onChange={e => { setText(e.target.value); setActive(0); }} onKeyDown={onKeyDown} maxLength={60}
          role="combobox" aria-expanded aria-controls="search-results" aria-activedescendant={results.length ? `result-${active}` : undefined}
          aria-label="Search leads, salespeople, vehicles and screens" placeholder="Search leads, salespeople, vehicles…"
          className="h-13 w-full bg-transparent text-base outline-none placeholder:text-ink-3" />
        <kbd className="rounded-md bg-panel px-1.5 py-px font-sans text-2xs text-ink-3 ring-1 ring-line max-md:hidden">Esc</kbd>
      </div>
      <ul id="search-results" role="listbox" aria-label="Results" className="min-h-0 flex-1 overflow-y-auto p-2">
        {results.map((r, i) => (
          <li key={r.id} role="presentation">
            {r.group !== results[i - 1]?.group && <div className="px-2.5 pt-2 pb-1 text-2xs text-ink-3">{r.group}</div>}
            <div id={`result-${i}`} role="option" aria-selected={i === active} onMouseMove={() => setActive(i)} onClick={() => choose(r)}
              className={cn('flex cursor-pointer items-center gap-3 rounded-control px-2.5 py-2', i === active && 'bg-panel')}>
              {r.media}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{r.title}</span>
                {r.hint && <span className="block truncate text-xs text-ink-3">{r.hint}</span>}
              </span>
              {i === active && <CornerDownLeft className="size-3.5 shrink-0 text-ink-3" />}
            </div>
          </li>
        ))}
        {!results.length && <li className="px-4 py-10 text-center text-ink-3">Nothing matches “{text}”.</li>}
      </ul>
    </Overlay>
  );
}
