// Answers of the demo assistant. They are built from the same records the dashboards show,
// so the numbers always match. Replace `answer` with a call to a real model later.
import { compactMoney, money } from '../lib/format';
import { appointments, kpiData, leads, salespeople, vehicles } from './mockData';

function longestOnLot(): string {
  const top = vehicles.filter(v => v.status === 'available').sort((a, b) => b.daysOnLot - a.daysOnLot).slice(0, 3);
  return `Available vehicles with the most days on lot:\n\n${top.map((v, i) => `**${i + 1}. ${v.year} ${v.make} ${v.model} ${v.trim}** — ${v.daysOnLot} days (price ${money(v.price)})`).join('\n')}\n\n**Recommendation:** Consider a 3–5% price reduction or a targeted Meta campaign for these units.`;
}

function topPerformers(): string {
  const top = [...salespeople].sort((a, b) => a.rank - b.rank).slice(0, 5);
  const avg = kpiData.vehiclesSoldMTD / salespeople.length;
  const lead = top[0];
  const pct = Math.round(((lead.salesMTD - avg) / avg) * 100);
  return `Your **top 5 salespeople** this month:\n\n${top.map((s, i) => `${i + 1}. **${s.name}** — ${s.salesMTD} units · ${compactMoney(s.salesMTD * s.avgDealValue)} · ${s.conversionRate}% conversion`).join('\n')}\n\n${lead.name.split(' ')[0]} is **${pct}% above** the team average of ${avg.toFixed(1)} units.`;
}

function hottestLeads(): string {
  const open = leads.filter(l => l.status !== 'won' && l.status !== 'lost').sort((a, b) => b.score - a.score).slice(0, 3);
  return `**Top 3 open leads** by score:\n\n${open.map((l, i) => `**${i + 1}. ${l.customerName}** — score ${l.score}/100\n• Interest: ${l.vehicleInterest} · Budget: ${compactMoney(l.budget)} · Owner: ${l.assignedTo}`).join('\n\n')}\n\n**Tip:** Leads that go 24 hours without contact lose a large share of their close probability.`;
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
  return `**Most leads per available unit:**\n\n${top.map(([m, r]) => `• ${m} — ${r.leads} leads, ${r.available} units available`).join('\n')}\n\nNEO CONNECT can auto-assign these leads to your top salespeople.`;
}

function draftSms(): string {
  return `Here's a follow-up SMS draft:\n\nHi [Name],\n\nJust checking in — the **[Vehicle]** you asked about is still available. We have special financing this week.\n\nWould tomorrow at 2 PM work for a quick test drive? Reply YES and I'll have it ready.\n\n— [Salesperson], MEI Group`;
}

function conversion(): string {
  const won = leads.filter(l => l.status === 'won').length;
  const lost = leads.filter(l => l.status === 'lost').length;
  return `**Conversion this month**\n\n• Team average conversion rate: **${kpiData.conversionRate}%**\n• Leads won: ${won} · lost: ${lost} · still open: ${leads.length - won - lost}\n• Units sold MTD: ${kpiData.vehiclesSoldMTD} · revenue MTD: ${compactMoney(kpiData.totalRevenueMTD)}\n\nFaster first contact (NEO CONNECT routing and Amazon Connect follow-up) is the biggest lever for this number.`;
}

export function answer(input: string): string {
  const l = input.toLowerCase();
  // Drafts go first: those questions also mention leads.
  if (l.includes('draft') || l.includes('sms') || l.includes('follow')) return draftSms();
  if (l.includes('longest') || l.includes('lot') || l.includes('slow')) return longestOnLot();
  if (l.includes('top') || l.includes('perform') || l.includes('best')) return topPerformers();
  if (l.includes('hot') || l.includes('lead') || l.includes('summar')) return hottestLeads();
  if (l.includes('sell') || l.includes('demand') || l.includes('inventory')) return demandVsSupply();
  if (l.includes('conversion') || l.includes('rate') || l.includes('trend')) return conversion();
  // The user's own text is NOT echoed back, and replies are rendered as React text (never as HTML).
  return `I've reviewed your ${vehicles.length}-vehicle inventory, ${leads.length} active leads, and ${salespeople.length} salespeople.\n\nHere's what I recommend:\n\n1. **Immediate action:** Review the top 10 leads by score and assign them to your top 3 available salespeople.\n2. **This week:** Focus on vehicles with 60+ days on lot — a small price adjustment usually brings more inquiries.\n3. **Automation:** Set up NEO CONNECT follow-ups for leads inactive 24 hours or more.\n\nTry one of the quick questions for specific numbers.`;
}

export const greeting = `Hello! I'm your **TripAI Sales Assistant**.\n\nI have full context of your dealership:\n• **${vehicles.length} vehicles** in inventory\n• **${leads.length} active leads**\n• **${salespeople.length} salespeople**\n• **${appointments.length} appointments**\n\nAsk me anything!`;
