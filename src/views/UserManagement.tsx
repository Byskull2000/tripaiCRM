import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AnimatePresence } from 'motion/react';
import { Info, Mail, Phone, SearchX, Trash2, UserPlus } from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button, IconButton } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState, Notice } from '../components/ui/Details';
import { Field, Input, SearchInput, Switch } from '../components/ui/Field';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Overlay';
import { Count, Page, Toolbar } from '../components/ui/Page';
import { FilterTabs } from '../components/ui/FilterTabs';
import { showToast } from '../components/ui/toast';
import { localDate } from '../data/mockData';
import { cn } from '../lib/cn';
import { shortDate } from '../lib/format';
import type { Tone } from '../lib/tone';
import { useUrlState } from '../lib/history';

type Role = 'President' | 'Manager' | 'Salesperson' | 'Viewer';
interface AppUser {
  id: string; name: string; email: string; phone: string; role: Role; region: string; active: boolean; added: string;
}

const roles: Record<Role, { tone: Tone; access: string }> = {
  President:   { tone: 'progress',access: 'Full access, all reports' },
  Manager:     { tone: 'info',    access: 'All salespeople, activity, users' },
  Salesperson: { tone: 'good',    access: 'Own leads, inbox, appointments' },
  Viewer:      { tone: 'neutral', access: 'Read-only dashboards' },
};
const roleNames = Object.keys(roles) as Role[];

const seed: AppUser[] = [
  { id: 'u1', name: 'Jose Gonzalez', email: 'jose.gonzalez@example.com', phone: '+1 (214) 555-0142', role: 'Manager', region: 'DFW', active: true, added: '2026-12-01' },
  { id: 'u2', name: 'MEI Group President', email: 'president@example.com', phone: '+1 (214) 555-0100', role: 'President', region: 'All', active: true, added: '2026-12-01' },
  { id: 'u3', name: 'Marco Rivera', email: 'marco.rivera@example.com', phone: '+1 (214) 555-0177', role: 'Salesperson', region: 'DFW', active: true, added: '2026-12-05' },
  { id: 'u4', name: 'Dana Whitfield', email: 'dana.whitfield@example.com', phone: '+1 (214) 555-0188', role: 'Viewer', region: 'DFW', active: false, added: '2026-12-10' },
];

const STORE = 'tripai-demo-users';

const isRole = (r: unknown): r is Role => typeof r === 'string' && r in roles;
const isUser = (u: unknown): u is AppUser => {
  if (!u || typeof u !== 'object') return false;
  const x = u as Record<string, unknown>;
  return typeof x.id === 'string' && typeof x.name === 'string' && typeof x.email === 'string'
    && typeof x.phone === 'string' && isRole(x.role) && typeof x.region === 'string'
    && typeof x.active === 'boolean' && typeof x.added === 'string';
};

/** Saved users, or the seed list if storage is empty, blocked, corrupt, or from an older version. */
function loadUsers(): AppUser[] {
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return seed;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 && parsed.every(isUser) ? parsed : seed;
  } catch {
    return seed;
  }
}

const emptyForm = { name: '', email: '', phone: '', role: 'Salesperson' as Role, region: 'DFW' };

function AddUserModal({ users, onAdd, onClose }: { users: AppUser[]; onAdd: (user: AppUser) => void; onClose: () => void }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const set = (patch: Partial<typeof emptyForm>) => setForm(f => ({ ...f, ...patch }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const name = form.name.trim(), email = form.email.trim().toLowerCase();
    if (!name) return setError('Enter a name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Enter a valid email address.');
    if (users.some(u => u.email === email)) return setError('A user with this email already exists.');
    onAdd({ ...form, id: `u${Date.now()}`, name, email, phone: form.phone.trim(), active: true, added: localDate() });
  };

  return (
    <Modal title="Add user" subtitle={roles[form.role].access} onClose={onClose}
      footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" form="add-user" variant="primary" icon={UserPlus}>Add user</Button></>}>
      <form id="add-user" noValidate onSubmit={submit} className="space-y-4">
        <Field label="Full name"><Input value={form.name} onChange={e => set({ name: e.target.value })} maxLength={80} data-autofocus /></Field>
        <Field label="Email"><Input type="email" value={form.email} onChange={e => set({ email: e.target.value })} maxLength={120} /></Field>
        <Field label="Mobile phone (optional)"><Input type="tel" value={form.phone} onChange={e => set({ phone: e.target.value })} maxLength={30} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Role"><Select value={form.role} onChange={role => set({ role })} options={roleNames.map(r => ({ value: r, label: r }))} /></Field>
          <Field label="Region"><Select value={form.region} onChange={region => set({ region })} options={['DFW', 'Houston', 'Austin', 'San Antonio', 'All'].map(r => ({ value: r, label: r }))} /></Field>
        </div>
        {error && <div role="alert"><Notice tone="bad">{error}</Notice></div>}
      </form>
    </Modal>
  );
}

export function UserManagement() {
  const [users, setUsers] = useState<AppUser[]>(loadUsers);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<AppUser | null>(null);
  const [search, setSearch] = useUrlState<string>('q', '');
  const [role, setRole] = useUrlState<Role | 'all'>('role', 'all', ['all', ...roleNames]);

  useEffect(() => { try { localStorage.setItem(STORE, JSON.stringify(users)); } catch { /* storage is blocked */ } }, [users]);

  const add = (user: AppUser) => {
    setUsers(p => [user, ...p]);
    setAdding(false);
    showToast(`${user.name} added. An invite email would be sent in production.`);
  };
  const toggle = (id: string) => setUsers(p => p.map(u => (u.id === id ? { ...u, active: !u.active } : u)));
  const remove = (user: AppUser) => {
    setUsers(p => p.filter(u => u.id !== user.id));
    setRemoving(null);
    showToast(`${user.name} removed.`);
  };

  const q = search.trim().toLowerCase();
  const filtered = users.filter(u => (role === 'all' || u.role === role) && `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(q));

  return (
    <Page title="Users" description={`${users.filter(u => u.active).length} of ${users.length} people can sign in.`}
      actions={<Button variant="primary" icon={UserPlus} onClick={() => setAdding(true)}>Add user</Button>}>
      <Toolbar endOnDesktop end={<Count value={filtered.length} one="user" />}>
        <FilterTabs shown={filtered.length} className="max-md:order-1 max-md:grow-0!" label="Role" value={role} onChange={setRole}
          options={[{ value: 'all', label: 'All', count: users.length }, ...roleNames.map(r => ({ value: r, label: r, count: users.filter(u => u.role === r).length }))]} />
        <SearchInput value={search} onChange={setSearch} placeholder="Search users" className="w-56 max-md:flex-1" />
      </Toolbar>

      {filtered.length === 0
        ? <EmptyState icon={SearchX} title="No users match" hint="Try another name or role." />
        : (
          <Card flush className="@container divide-y divide-line">
            {filtered.map(u => (
              <div key={u.id} className="flex items-center gap-4 px-5 py-3.5 max-md:px-4 @max-xl:flex-wrap @max-xl:gap-3">
                <span className={cn('flex min-w-0 flex-1 items-center gap-3 @max-xl:basis-full', !u.active && 'opacity-55')}>
                  <Avatar name={u.name} size="lg" />
                  <span className="min-w-0">
                    <span className="block font-medium">{u.name}</span>
                    <span className="flex flex-wrap gap-x-2 text-xs text-ink-3">
                      <span className="inline-flex min-w-0 items-center gap-1"><Mail aria-hidden="true" className="size-3 shrink-0" /><span className="break-all">{u.email}</span></span>
                      {u.phone && <span className="inline-flex items-center gap-1"><Phone aria-hidden="true" className="size-3 shrink-0" />{u.phone}</span>}
                    </span>
                    <span className="block text-xs text-ink-3 @4xl:hidden">{roles[u.role].access}</span>
                    <span className="block text-xs text-ink-3 @3xl:hidden">{u.region} · {u.added}</span>
                  </span>
                </span>
                <span className="w-56 text-xs text-ink-3 @max-4xl:hidden">{roles[u.role].access}</span>
                <span className="w-32 text-xs text-ink-3 @max-3xl:hidden">{u.region} · {shortDate(u.added)}</span>
                <span className="flex w-24 @max-xl:w-auto @max-xl:flex-1"><Badge tone={roles[u.role].tone}>{u.role}</Badge></span>
                <Switch checked={u.active} onChange={() => toggle(u.id)} label={`Access for ${u.name}`} />
                <IconButton icon={Trash2} label={`Remove ${u.name}`} onClick={() => setRemoving(u)} className="-mr-2 hover:text-bad-ink" />
              </div>
            ))}
          </Card>
        )}

      <Notice icon={Info}>Demo only: users are saved in this browser and do not create real logins. Production would use your company sign-in (SSO).</Notice>

      <AnimatePresence>
        {adding && <AddUserModal key="add" users={users} onAdd={add} onClose={() => setAdding(false)} />}
        {removing && (
          <Modal key="remove" title={`Remove ${removing.name}?`} onClose={() => setRemoving(null)}
            footer={<><Button onClick={() => setRemoving(null)}>Keep</Button><Button variant="danger" icon={Trash2} onClick={() => remove(removing)}>Remove</Button></>}>
            <p className="text-ink-2">They will lose access to TripAI. To block them for a while, turn off their access instead.</p>
          </Modal>
        )}
      </AnimatePresence>
    </Page>
  );
}
