// The daily round: the few decisions the manager should make today, each one with its action ready.
// Everything is picked from the same records and rules as the rest of the app (see insights.ts).
import { currentUser } from '../components/navigation';
import { money } from '../lib/format';
import { channelLabel, leadStatus } from '../lib/status';
import { adQueue, agingVehicles, atRisk, focusLeads, leadHealth, openLeads, quietDays } from './insights';
import { adPreviews } from './marketing';
import type { AdPreview } from './marketing';
import { leads, messages, salespeople } from './mockData';
import type { Lead, Salesperson, Vehicle } from './mockData';

export type DecisionKind = 'reply' | 'lead' | 'car' | 'ad';

/** `label` goes on the button; `done` says what happened, once it is chosen. */
interface Action { label: string; done: string }

export interface Decision {
  id: string;
  kind: DecisionKind;
  /** Who or what it is about. */
  name: string;
  /** Short reason, for lists. */
  reason: string;
  /** The problem in one sentence. */
  headline: string;
  detail?: string;
  /** Money that depends on it: the customer's budget or the price of the car. */
  value?: number;
  facts?: { label: string; value: string }[];
  /** Text ready to send. The manager can change it. */
  draft?: { label: string; to?: string; text: string };
  ad?: AdPreview;
  /** What the second option means. */
  note?: string;
  main: Action;
  alt: Action;
  lead?: Lead;
}

/** Share taken off the price when a car needs a push. */
export const PRICE_CUT = 0.03;
const LEADS_PER_ROUND = 3;

const firstName = (name: string) => name.split(' ')[0];
const carName = (v: Vehicle) => `${v.year} ${v.make} ${v.model}`;
const loweredPrice = (v: Vehicle) => Math.round((v.price * (1 - PRICE_CUT)) / 100) * 100;
/** "6d ago" -> "6 days ago", for sentences. */
const longTime = (time: string) => time.replace(/^(\d+)([hd]) ago$/, (_, n: string, unit: string) => `${n} ${unit === 'h' ? 'hour' : 'day'}${n === '1' ? '' : 's'} ago`);
const nameList = new Intl.ListFormat('en', { type: 'conjunction' });

// ─── Who can take a customer: active now, best conversion first ──────────────

const available = salespeople.filter(s => s.status === 'active').sort((a, b) => b.conversionRate - a.conversionRate);
const taken = new Set<string>();

/** A different person each time, and never the one who already has the customer. */
function helperFor(lead: Lead): Salesperson | undefined {
  const person = available.find(s => s.name !== lead.assignedTo && !taken.has(s.id));
  if (person) taken.add(person.id);
  return person;
}

function handOver(lead: Lead): Pick<Decision, 'alt' | 'note'> {
  const person = helperFor(lead);
  if (!person) return { alt: { label: `Remind ${firstName(lead.assignedTo)}`, done: `Reminder sent to ${lead.assignedTo}` } };
  return {
    alt: { label: `Give to ${firstName(person.name)}`, done: `Given to ${person.name}` },
    note: `${person.name} is active now and closes ${person.conversionRate}% of leads.`,
  };
}

// ─── Aging cars, with the open leads that asked for the same model ───────────

const agingCars = agingVehicles
  .map(car => ({ car, buyers: openLeads.filter(l => l.vehicleInterest === carName(car)) }))
  .sort((a, b) => b.car.daysOnLot - a.car.daysOnLot);
/** The one most customers asked for; the oldest one if there is a tie. */
const wanted = agingCars.filter(c => c.buyers.length > 0).sort((a, b) => b.buyers.length - a.buyers.length)[0];
/** The oldest one, of another model. */
const oldest = agingCars.find(c => !wanted || carName(c.car) !== carName(wanted.car));

const carFacts = (car: Vehicle) => [
  { label: 'On the lot', value: `${car.daysOnLot} days` },
  { label: 'Price', value: money(car.price) },
  { label: 'Color', value: car.color },
];

function wantedCar({ car, buyers }: { car: Vehicle; buyers: Lead[] }): Decision {
  const customers = buyers.length === 1 ? buyers[0].customerName : `${buyers.length} customers`;
  return {
    id: `wanted-${car.id}`, kind: 'car', name: `${carName(car)} ${car.trim}`, reason: `${car.daysOnLot} days on the lot`, value: car.price,
    headline: `${customers} asked for a ${carName(car)}, and this one has been here ${car.daysOnLot} days`,
    facts: carFacts(car),
    draft: {
      label: `Message to ${customers}`, to: nameList.format(buyers.map(l => l.customerName)),
      text: `Hi ${buyers.length === 1 ? firstName(buyers[0].customerName) : '[first name]'}, this is ${currentUser.firstName} from ${currentUser.company}. You asked about the ${carName(car)}. We have a ${car.trim} in ${car.color.toLowerCase()} for ${money(car.price)}. Would you like to drive it this week?`,
    },
    main: { label: `Write to ${customers}`, done: `Message sent to ${customers}` },
    alt: { label: `Lower to ${money(loweredPrice(car))}`, done: `Price lowered to ${money(loweredPrice(car))}` },
  };
}

function oldestCar({ car, buyers }: { car: Vehicle; buyers: Lead[] }): Decision {
  return {
    id: `oldest-${car.id}`, kind: 'car', name: `${carName(car)} ${car.trim}`, reason: `${car.daysOnLot} days on the lot`, value: car.price,
    headline: `This ${carName(car)} has been on the lot for ${car.daysOnLot} days`,
    detail: buyers.length ? `${buyers.length} open ${buyers.length === 1 ? 'lead asks' : 'leads ask'} for this model.` : 'No open lead asks for this model.',
    facts: carFacts(car),
    draft: { label: 'Suggested ad', text: `${carName(car)} ${car.trim}, ${money(car.price)}. ${car.features.slice(0, 3).join(', ')}. Book your test drive today.` },
    main: { label: 'Create this ad', done: 'Ad created' },
    alt: { label: `Lower to ${money(loweredPrice(car))}`, done: `Price lowered to ${money(loweredPrice(car))}` },
  };
}

// ─── Customers: the one waiting for a reply, and the leads with the most to lose ──

const unread = messages.filter(m => !m.read);

function replies(): Decision[] {
  const message = unread[0];
  const lead = message && leads.find(l => l.id === message.leadId);
  if (!lead) return [];
  return [{
    id: `reply-${message.id}`, kind: 'reply', name: lead.customerName, reason: `Wrote ${longTime(message.time)}`, value: lead.budget, lead,
    headline: `${lead.customerName} wrote ${longTime(message.time)} and has no reply`,
    detail: `“${message.subject}”`,
    facts: [
      { label: 'Channel', value: channelLabel[message.channel] },
      { label: 'Stage', value: leadStatus[lead.status].label },
      { label: 'Assigned to', value: lead.assignedTo },
    ],
    draft: {
      label: 'Suggested reply',
      text: `Hi ${firstName(lead.customerName)}, this is ${currentUser.firstName}, the manager at ${currentUser.company}. Sorry for the wait. I got your message and I want to help you myself. When is a good time to call you today?`,
    },
    main: { label: 'Send reply', done: 'Reply sent' },
    ...handOver(lead),
  }];
}

/** What to say depends on how far the customer got. */
const followUp: Partial<Record<Lead['status'], (car: string) => string>> = {
  new: car => `Thanks for asking about the ${car}. Are you still looking for one? I can answer any question today.`,
  contacted: car => `We talked about the ${car} a few days ago. Is it still the right car for you, or should we look at another one?`,
  qualified: car => `Would you like to drive a ${car} this week? Tell me the day and I will have it ready.`,
  proposal: car => `I went over your offer for the ${car} myself. Do you have five minutes today to look at it together?`,
};

function quietLead(lead: Lead): Decision {
  const quiet = quietDays(lead);
  return {
    id: lead.id, kind: 'lead', name: lead.customerName, reason: `Quiet ${quiet} days`, value: lead.budget, lead,
    headline: `${lead.customerName} has not heard from us in ${quiet} days`,
    detail: `Wants a ${lead.vehicleInterest}.`,
    facts: [
      { label: 'Stage', value: leadStatus[lead.status].label },
      { label: 'Score', value: `${lead.score} of 100` },
      { label: 'Assigned to', value: lead.assignedTo },
    ],
    draft: {
      label: 'Suggested message',
      text: `Hi ${firstName(lead.customerName)}, this is ${currentUser.firstName}, the manager at ${currentUser.company}. ${followUp[lead.status]?.(lead.vehicleInterest) ?? ''}`.trim(),
    },
    main: { label: 'Send message', done: 'Message sent' },
    ...handOver(lead),
  };
}

function pendingAds(): Decision[] {
  return adPreviews.filter(ad => !ad.live).slice(0, 1).map(ad => ({
    id: `ad-${ad.vehicle}`, kind: 'ad', name: ad.vehicle, reason: 'Waiting for your approval', ad,
    headline: 'This ad is ready. Can it go out?',
    main: { label: 'Approve ad', done: 'Ad approved' },
    alt: { label: 'Send back', done: 'Ad sent back for changes' },
  }));
}

// ─── The round, most urgent first ────────────────────────────────────────────

const replyDecisions = replies();
/** Customers who already have a message in this round do not get a second one. */
const alreadyIn = new Set([...replyDecisions.map(d => d.lead?.id), ...(wanted?.buyers.map(l => l.id) ?? [])]);

export const decisions: Decision[] = [
  ...replyDecisions,
  ...focusLeads.filter(l => !alreadyIn.has(l.id)).slice(0, LEADS_PER_ROUND).map(quietLead),
  ...(wanted ? [wantedCar(wanted)] : []),
  ...(oldest ? [oldestCar(oldest)] : []),
  ...pendingAds(),
];

export const valueOf = (rows: Decision[]) => rows.reduce((sum, d) => sum + (d.value ?? 0), 0);

/** What is left outside the round, for a manager with more time. */
export const beyondRound = {
  messages: unread.length - decisions.filter(d => d.kind === 'reply').length,
  leads: atRisk.count - decisions.filter(d => d.lead && leadHealth(d.lead) === 'risk').length,
  ads: adQueue.waiting - decisions.filter(d => d.kind === 'ad').length,
};
