import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, TrendingUp, Car, Users, Target, Zap, RotateCcw } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { salespeople, vehicles, leads, appointments, kpiData } from '../data/mockData';

interface ChatMessage { id: string; role: 'user' | 'assistant'; content: string; timestamp: Date }

const suggestions = [
  { icon: <TrendingUp size={13} />, text: 'Which vehicles have been on lot the longest?' },
  { icon: <Users size={13} />,      text: 'Who are my top-performing salespeople this month?' },
  { icon: <Target size={13} />,     text: 'Summarize my hottest leads right now' },
  { icon: <Car size={13} />,        text: 'What inventory is most likely to sell this week?' },
  { icon: <Sparkles size={13} />,   text: "Draft a follow-up SMS for a lead who hasn't responded" },
  { icon: <Zap size={13} />,        text: "What's my conversion rate this month?" },
];

const money = (n: number) => `$${n.toLocaleString()}`;
const k = (n: number) => `$${Math.round(n / 1000)}K`;

// Canned replies, built from the same mock data the dashboards show, so the numbers match.

function longestOnLot(): string {
  const top = vehicles.filter(v => v.status === 'available').sort((a, b) => b.daysOnLot - a.daysOnLot).slice(0, 3);
  return `Available vehicles with the most days on lot:\n\n${top.map((v, i) => `**${i + 1}. ${v.year} ${v.make} ${v.model} ${v.trim}** — ${v.daysOnLot} days (price ${money(v.price)})`).join('\n')}\n\n💡 **Recommendation:** Consider a 3–5% price reduction or a targeted Meta campaign for these units.`;
}

function topPerformers(): string {
  const top = [...salespeople].sort((a, b) => a.rank - b.rank).slice(0, 5);
  const avg = kpiData.vehiclesSoldMTD / salespeople.length;
  const lead = top[0];
  const pct = Math.round(((lead.salesMTD - avg) / avg) * 100);
  return `Your **top 5 salespeople** this month:\n\n${top.map((s, i) => `${i + 1}. **${s.name}** — ${s.salesMTD} units · ${k(s.salesMTD * s.avgDealValue)} · ${s.conversionRate}% conversion`).join('\n')}\n\n${lead.name.split(' ')[0]} is **${pct}% above** the team average of ${avg.toFixed(1)} units.`;
}

function hottestLeads(): string {
  const open = leads.filter(l => l.status !== 'won' && l.status !== 'lost').sort((a, b) => b.score - a.score).slice(0, 3);
  return `🔥 **Top 3 open leads** by score:\n\n${open.map((l, i) => `**${i + 1}. ${l.customerName}** — score ${l.score}/100\n- Interest: ${l.vehicleInterest} · Budget: ${k(l.budget)} · Owner: ${l.assignedTo}`).join('\n\n')}\n\n**Tip:** Leads that go 24 hours without contact lose a large share of their close probability.`;
}

function demandVsSupply(): string {
  const rows = new Map<string, { leads: number; available: number }>();
  for (const l of leads) {
    const model = l.vehicleInterest.split(' ').slice(1).join(' ');
    const r = rows.get(model) ?? { leads: 0, available: 0 };
    r.leads++;
    rows.set(model, r);
  }
  for (const v of vehicles) {
    const r = rows.get(`${v.make} ${v.model}`);
    if (r && v.status === 'available') r.available++;
  }
  const top = [...rows.entries()].sort((a, b) => b[1].leads / Math.max(1, b[1].available) - a[1].leads / Math.max(1, a[1].available)).slice(0, 3);
  return `📊 **Most leads per available unit:**\n\n${top.map(([m, r]) => `• ${m} — ${r.leads} leads, ${r.available} units available`).join('\n')}\n\nNEO CONNECT can auto-assign these leads to your top salespeople.`;
}

function draftSms(): string {
  return `Here's a follow-up SMS draft:\n\n---\nHi [Name] 👋\n\nJust checking in — the **[Vehicle]** you asked about is still available. We have special financing this week.\n\nWould tomorrow at 2 PM work for a quick test drive? Reply YES and I'll have it ready 🚗\n\n— [Salesperson], MEI Group\n---`;
}

function conversion(): string {
  const won = leads.filter(l => l.status === 'won').length;
  const lost = leads.filter(l => l.status === 'lost').length;
  return `📈 **Conversion this month**\n\n• Team average conversion rate: **${kpiData.conversionRate}%**\n• Leads won: ${won} · lost: ${lost} · still open: ${leads.length - won - lost}\n• Units sold MTD: ${kpiData.vehiclesSoldMTD} · revenue MTD: ${k(kpiData.totalRevenueMTD)}\n\nFaster first contact (NEO CONNECT routing and Amazon Connect follow-up) is the biggest lever for this number.`;
}

function getAIResponse(input: string): string {
  const l = input.toLowerCase();
  if (l.includes('longest') || l.includes('lot') || l.includes('slow')) return longestOnLot();
  if (l.includes('top') || l.includes('perform') || l.includes('best')) return topPerformers();
  if (l.includes('hot') || l.includes('lead') || l.includes('summar')) return hottestLeads();
  if (l.includes('sell') || l.includes('demand') || l.includes('inventory')) return demandVsSupply();
  if (l.includes('draft') || l.includes('sms') || l.includes('follow')) return draftSms();
  if (l.includes('conversion') || l.includes('rate') || l.includes('trend')) return conversion();
  // The user's own text is NOT echoed back, and replies are rendered as React text (never as HTML).
  return `I've reviewed your ${vehicles.length}-vehicle inventory, ${leads.length} active leads, and ${salespeople.length} salespeople.\n\nHere's what I recommend:\n\n1. **Immediate action:** Review the top 10 leads by score and assign them to your top 3 available salespeople.\n2. **This week:** Focus on vehicles with 60+ days on lot — a small price adjustment usually brings more inquiries.\n3. **Automation:** Set up NEO CONNECT follow-ups for leads inactive 24 hours or more.\n\nTry one of the quick questions on the right for specific numbers.`;
}

const greeting = `👋 Hello! I'm your **TripAI Sales Assistant**.\n\nI have full context of your dealership:\n- 📦 **${vehicles.length} vehicles** in inventory\n- 🎯 **${leads.length} active leads**\n- 👥 **${salespeople.length} salespeople**\n- 📅 **${appointments.length} appointments**\n\nAsk me anything!`;

/** Renders **bold** segments as <strong> using React nodes, so no text is ever treated as HTML. */
function renderInline(line: string): React.ReactNode[] {
  return line.split(/\*\*(.*?)\*\*/g).map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : part));
}

function renderContent(content: string) {
  return content.split('\n').map((line, i) => {
    if (!line) return <div key={i} style={{ height: 6 }} />;
    const isList = line.startsWith('•') || /^\d+\./.test(line);
    return (
      <div key={i} style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 1, color: isList ? '#555' : '#1A1A1A', paddingLeft: isList ? 12 : 0 }}>
        {renderInline(line)}
      </div>
    );
  });
}

let nextId = 1;

export const AIAssistant: React.FC = () => {
  const [msgs, setMsgs] = useState<ChatMessage[]>(() => [{ id: 'greeting', role: 'assistant', timestamp: new Date(), content: greeting }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const send = (text?: string) => {
    const q = (text ?? input).trim();
    if (!q || loading) return;
    setInput('');
    setMsgs(p => [...p, { id: `m${nextId++}`, role: 'user', content: q, timestamp: new Date() }]);
    setLoading(true);
    timer.current = setTimeout(() => {
      setMsgs(p => [...p, { id: `m${nextId++}`, role: 'assistant', content: getAIResponse(q), timestamp: new Date() }]);
      setLoading(false);
    }, 1200);
  };

  return (
    <div className="responsive-split" style={{ display: 'flex', gap: 16, height: 'calc(100vh - 160px)', minHeight: 500 }}>
      {/* Chat */}
      <div className="split-main" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#FDF1EF', border: '2px solid #F5C6BE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={22} color="#C0392B" />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#1A1A1A' }}>TripAI Sales Assistant</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#888' }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#2D8653' }} />
                Online · Demo answers from your dashboard data
              </div>
            </div>
            <button onClick={() => setMsgs(m => m.slice(0, 1))} style={{ marginLeft: 'auto', background: '#fff', border: '1px solid #D6D3CD', borderRadius: 7, padding: '0 12px', minHeight: 40, color: '#888', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
              <RotateCcw size={11} /> Clear
            </button>
          </div>
        </Card>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14, paddingRight: 2 }} aria-live="polite">
          {msgs.map(msg => (
            <div key={msg.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', flexShrink: 0, background: msg.role === 'user' ? '#6B4FA0' : '#FDF1EF', border: msg.role === 'user' ? 'none' : '1px solid #F5C6BE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: msg.role === 'user' ? '#fff' : '#C0392B' }}>
                {msg.role === 'user' ? 'JG' : <Bot size={16} />}
              </div>
              <div style={{
                maxWidth: '75%',
                background: msg.role === 'user' ? '#F3EEF8' : '#fff',
                border: `1px solid ${msg.role === 'user' ? '#D8C9EE' : '#E8E6E2'}`,
                borderRadius: msg.role === 'user' ? '12px 3px 12px 12px' : '3px 12px 12px 12px',
                padding: '12px 14px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              }}>
                {msg.role === 'user'
                  ? <div style={{ fontSize: 13, lineHeight: 1.6, color: '#1A1A1A', whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                  : renderContent(msg.content)}
                <div style={{ fontSize: 10, color: '#BBBBBB', marginTop: 6, textAlign: msg.role === 'user' ? 'right' : 'left' }}>
                  {msg.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#FDF1EF', border: '1px solid #F5C6BE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={16} color="#C0392B" />
              </div>
              <div style={{ background: '#fff', border: '1px solid #E8E6E2', borderRadius: '3px 12px 12px 12px', padding: '12px 16px', display: 'flex', gap: 4, alignItems: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: '#C0392B', animation: `typing-dot 1.4s ${i * 0.2}s infinite` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <textarea value={input} onChange={e => setInput(e.target.value)} maxLength={500}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Ask me about inventory, leads, performance…"
            aria-label="Message the sales assistant"
            rows={2}
            style={{ flex: 1, background: '#fff', border: '1px solid #D6D3CD', borderRadius: 10, padding: '10px 14px', color: '#1A1A1A', fontSize: 13, resize: 'none' }}
          />
          <button onClick={() => send()} disabled={!input.trim() || loading}
            style={{ background: '#C0392B', border: 'none', borderRadius: 10, padding: '0 18px', minHeight: 48, color: '#fff', fontWeight: 600, cursor: input.trim() ? 'pointer' : 'not-allowed', opacity: input.trim() ? 1 : 0.5, display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, flexShrink: 0 }}>
            <Send size={14} /> Send
          </button>
        </div>
      </div>

      {/* Suggestions + context */}
      <div className="split-side" style={{ width: 240, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#1A1A1A', marginBottom: 12 }}>💡 Quick Questions</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {suggestions.map(s => (
              <button key={s.text} onClick={() => send(s.text)} disabled={loading}
                style={{ background: '#FAFAF9', border: '1px solid #E8E6E2', borderRadius: 8, padding: '9px 11px', minHeight: 44, color: '#555', fontSize: 12, textAlign: 'left', cursor: 'pointer', display: 'flex', gap: 7, alignItems: 'flex-start', transition: 'all 0.12s' }}
                onMouseEnter={e => { e.currentTarget.style.background = '#FDF1EF'; e.currentTarget.style.borderColor = '#F5C6BE'; e.currentTarget.style.color = '#C0392B'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#FAFAF9'; e.currentTarget.style.borderColor = '#E8E6E2'; e.currentTarget.style.color = '#555'; }}
              >
                <span style={{ color: '#C0392B', flexShrink: 0, marginTop: 1 }}>{s.icon}</span>
                <span style={{ lineHeight: 1.4 }}>{s.text}</span>
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#1A1A1A', marginBottom: 12 }}>📊 Context</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { l: 'Inventory', v: `${vehicles.length} vehicles`, c: '#1D6FA4' },
              { l: 'Active Leads', v: String(leads.length), c: '#C0392B' },
              { l: 'Salespeople', v: String(salespeople.length), c: '#2D8653' },
              { l: 'Appointments', v: String(appointments.length), c: '#B45309' },
              { l: 'Revenue MTD', v: `$${(kpiData.totalRevenueMTD / 1e6).toFixed(1)}M`, c: '#6B4FA0' },
            ].map(item => (
              <div key={item.l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                <span style={{ color: '#888' }}>{item.l}</span>
                <span style={{ fontWeight: 700, color: item.c }}>{item.v}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
