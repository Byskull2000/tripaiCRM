import React, { useState, useEffect } from 'react';
import { UserPlus, Trash2, X, Search, ShieldCheck, Mail, Phone } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { localDate } from '../data/mockData';
import { useEscapeKey } from '../components/ui/useEscapeKey';
import { showToast } from '../components/ui/toast';

type Role = 'President' | 'Manager' | 'Salesperson' | 'Viewer';
interface AppUser {
  id: string; name: string; email: string; phone: string; role: Role; region: string; active: boolean; added: string;
}

const roleStyle: Record<Role, { color: string; bg: string; border: string; desc: string }> = {
  President:   { color: '#6B4FA0', bg: '#F3EEF8', border: '#D8C9EE', desc: 'Full access, all reports' },
  Manager:     { color: '#C0392B', bg: '#FDF1EF', border: '#F5C6BE', desc: 'All salespeople, ActivTrak, users' },
  Salesperson: { color: '#2D8653', bg: '#EBF5EE', border: '#BDE3CB', desc: 'Own leads, inbox, appointments' },
  Viewer:      { color: '#555555', bg: '#F0EFED', border: '#E0DDD8', desc: 'Read-only dashboards' },
};

const seed: AppUser[] = [
  { id: 'u1', name: 'Jose Gonzalez', email: 'jose.gonzalez@example.com', phone: '+1 (214) 555-0142', role: 'Manager', region: 'DFW', active: true, added: '2026-12-01' },
  { id: 'u2', name: 'MEI Group President', email: 'president@example.com', phone: '+1 (214) 555-0100', role: 'President', region: 'All', active: true, added: '2026-12-01' },
  { id: 'u3', name: 'Marco Rivera', email: 'marco.rivera@example.com', phone: '+1 (214) 555-0177', role: 'Salesperson', region: 'DFW', active: true, added: '2026-12-05' },
  { id: 'u4', name: 'Dana Whitfield', email: 'dana.whitfield@example.com', phone: '+1 (214) 555-0188', role: 'Viewer', region: 'DFW', active: false, added: '2026-12-10' },
];

const STORE = 'tripai-demo-users';

const isRole = (r: unknown): r is Role => typeof r === 'string' && r in roleStyle;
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
const input: React.CSSProperties = { width: '100%', background: '#fff', border: '1px solid #D6D3CD', borderRadius: 7, padding: '10px 12px', color: '#1A1A1A', fontSize: 14, minHeight: 44 };

export const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<AppUser[]>(loadUsers);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'Salesperson' as Role, region: 'DFW' });
  const [err, setErr] = useState('');

  useEffect(() => { try { localStorage.setItem(STORE, JSON.stringify(users)); } catch { /* ignore */ } }, [users]);

  const flash = (m: string) => showToast(m);
  useEscapeKey(() => setOpen(false), open);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim(), email = form.email.trim().toLowerCase();
    if (!name) return setErr('Enter a name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setErr('Enter a valid email address.');
    if (users.some(u => u.email === email)) return setErr('A user with this email already exists.');
    setUsers(p => [{ id: `u${Date.now()}`, name, email, phone: form.phone.trim(), role: form.role, region: form.region, active: true, added: localDate() }, ...p]);
    setForm({ name: '', email: '', phone: '', role: 'Salesperson', region: 'DFW' });
    setErr(''); setOpen(false); flash(`${name} added. An invite email would be sent in production.`);
  };

  const toggle = (id: string) => setUsers(p => p.map(u => u.id === id ? { ...u, active: !u.active } : u));
  const remove = (u: AppUser) => { if (window.confirm(`Remove ${u.name}?`)) { setUsers(p => p.filter(x => x.id !== u.id)); flash(`${u.name} removed.`); } };

  const filtered = users.filter(u => (u.name + u.email + u.role).toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#BBB' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users…" style={{ ...input, paddingLeft: 30 }} />
        </div>
        <button onClick={() => setOpen(true)} style={{ background: '#C0392B', color: '#fff', fontWeight: 600, fontSize: 14, padding: '0 18px', minHeight: 44, borderRadius: 8, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7 }}>
          <UserPlus size={16} /> Add User
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
        {(Object.keys(roleStyle) as Role[]).map(r => (
          <Card key={r}>
            <div style={{ fontSize: 11, color: '#888', fontWeight: 600, textTransform: 'uppercase' }}>{r}s</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: roleStyle[r].color }}>{users.filter(u => u.role === r).length}</div>
          </Card>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.map(u => {
          const rs = roleStyle[u.role];
          return (
            <Card key={u.id} style={{ opacity: u.active ? 1 : 0.6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: rs.bg, border: `2px solid ${rs.border}`, color: rs.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, flexShrink: 0 }}>
                  {u.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#1A1A1A' }}>{u.name}</div>
                  <div style={{ fontSize: 12, color: '#888', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Mail size={11} />{u.email}</span>
                    {u.phone && <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Phone size={11} />{u.phone}</span>}
                  </div>
                  <div style={{ fontSize: 11, color: '#AAA', marginTop: 2 }}>{rs.desc} · {u.region} · added {u.added}</div>
                </div>
                <span style={{ fontSize: 11, background: rs.bg, color: rs.color, border: `1px solid ${rs.border}`, padding: '3px 10px', borderRadius: 20, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <ShieldCheck size={12} />{u.role}
                </span>
                <button onClick={() => toggle(u.id)} style={{ minHeight: 40, padding: '0 14px', borderRadius: 7, border: '1px solid #D6D3CD', background: '#fff', color: u.active ? '#2D8653' : '#888', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                  {u.active ? 'Active' : 'Inactive'}
                </button>
                <button onClick={() => remove(u)} aria-label={`Remove ${u.name}`} style={{ minHeight: 40, minWidth: 40, borderRadius: 7, border: '1px solid #F5C6BE', background: '#FDF1EF', color: '#C0392B', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Trash2 size={15} />
                </button>
              </div>
            </Card>
          );
        })}
        {filtered.length === 0 && <div style={{ textAlign: 'center', color: '#888', padding: 30 }}>No users match your search.</div>}
      </div>

      <div style={{ fontSize: 11, color: '#888', background: '#FAFAF9', border: '1px solid #E8E6E2', borderRadius: 8, padding: '10px 14px' }}>
        Demo only: users are saved in this browser and do not create real logins. Production would use your company sign-in (SSO).
      </div>

      {open && (
        <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <form role="dialog" aria-modal="true" aria-labelledby="add-user-title" onSubmit={submit} onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: 12, padding: 22, width: '100%', maxWidth: 440, maxHeight: '90vh', overflow: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div id="add-user-title" style={{ fontSize: 17, fontWeight: 700, color: '#1A1A1A' }}>Add User</div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close add user" style={{ background: 'none', border: 'none', color: '#888', minHeight: 40, minWidth: 40, cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#555' }}>Full name
                <input style={{ ...input, marginTop: 4 }} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} maxLength={80} autoFocus />
              </label>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#555' }}>Email
                <input style={{ ...input, marginTop: 4 }} type="email" maxLength={120} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </label>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#555' }}>Mobile phone (optional)
                <input style={{ ...input, marginTop: 4 }} type="tel" maxLength={30} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </label>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#555' }}>Role
                <select style={{ ...input, marginTop: 4 }} value={form.role} onChange={e => setForm({ ...form, role: e.target.value as Role })}>
                  {(Object.keys(roleStyle) as Role[]).map(r => <option key={r} value={r}>{r} — {roleStyle[r].desc}</option>)}
                </select>
              </label>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#555' }}>Region
                <select style={{ ...input, marginTop: 4 }} value={form.region} onChange={e => setForm({ ...form, region: e.target.value })}>
                  {['DFW', 'Houston', 'Austin', 'San Antonio', 'All'].map(r => <option key={r}>{r}</option>)}
                </select>
              </label>
              {err && <div role="alert" style={{ color: '#C0392B', background: '#FDF1EF', border: '1px solid #F5C6BE', borderRadius: 7, padding: '8px 10px', fontSize: 12 }}>{err}</div>}
              <button type="submit" style={{ background: '#C0392B', color: '#fff', fontWeight: 600, fontSize: 14, minHeight: 46, borderRadius: 8, border: 'none', cursor: 'pointer' }}>Add user</button>
            </div>
          </form>
        </div>
      )}

      
    </div>
  );
};
