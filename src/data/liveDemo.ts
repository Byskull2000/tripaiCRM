// Script of the Live Demo: four stories told with the same records the dashboards show.
import { shortDate } from '../lib/format';
import { kpiData, localDate, topPerformer, vehicles } from './mockData';

export type IconName = 'megaphone' | 'mouse-pointer' | 'zap' | 'message-circle' | 'reply' | 'phone-call' | 'calendar-check' | 'trophy' | 'database' | 'truck' | 'phone';

export interface DemoStep {
  id: string;
  title: string;
  description: string;
  channel: string;
  icon: IconName;
  duration: number; // ms
  detail: string;
}

export type DemoMode = 'full' | 'neo' | 'cdk' | 'amazon';

// ─── Story data, taken from the same mock data the dashboards show ────────────

const rep = topPerformer;
const repFirst = rep.name.split(' ')[0];
const car = vehicles.find(v => v.model === 'RAV4' && v.status === 'available') ?? vehicles[0];
const carName = `${car.year} ${car.make} ${car.model} ${car.trim}`;
const money = (n: number) => `$${n.toLocaleString()}`;
const tomorrow = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return shortDate(localDate(d)); })();
export const customer = 'Jordan Mitchell';
export const dealValue = car.price;
export const commission = Math.round(dealValue * 0.03);

const fullSteps: DemoStep[] = [
  { id: 'f1', title: 'Meta Ad Published', channel: 'Meta Ads', icon: 'megaphone', duration: 2000,
    description: `TripAI publishes a targeted Meta campaign for the ${carName}.`,
    detail: `AI-optimized creative served to 42,800 qualified prospects in the ${rep.region} region. CTR: 3.2%.` },
  { id: 'f2', title: 'Customer Clicks Ad', channel: 'Meta → NEO CONNECT', icon: 'mouse-pointer', duration: 2500,
    description: `${customer} clicks the ad and submits an inquiry form.`,
    detail: `Lead captured: ${customer}, budget ${money(dealValue + 1600)}, interested in the ${carName}. Lead score: 87/100.` },
  { id: 'f3', title: 'NEO CONNECT Ingestion', channel: 'NEO CONNECT', icon: 'zap', duration: 2000,
    description: 'NEO CONNECT syncs the lead to the CRM instantly.',
    detail: `Lead assigned to ${rep.name} (top performer this month, ${rep.region}). Priority: HIGH.` },
  { id: 'f4', title: 'AI Follow-up Sent', channel: 'Amazon Connect / SMS', icon: 'message-circle', duration: 2500,
    description: 'TripAI sends a personalized SMS within 90 seconds.',
    detail: `"Hi Jordan! This is ${repFirst} from MEI Group. The ${carName} in ${car.color} is ready for a test drive. When works for you?"` },
  { id: 'f5', title: 'Customer Responds', channel: 'SMS → Inbox', icon: 'reply', duration: 2000,
    description: 'Jordan replies: "Tomorrow afternoon works great!"',
    detail: 'Response time: 4 minutes. Sentiment: positive. AI suggests scheduling the test drive now.' },
  { id: 'f6', title: 'Phone Call Connected', channel: 'Amazon Connect', icon: 'phone-call', duration: 3000,
    description: `Amazon Connect routes the call to ${rep.name}.`,
    detail: 'Call duration: 6:42. AI call summary: confirmed interest, discussed financing, agreed to a test drive. No trade-in.' },
  { id: 'f7', title: 'Appointment Booked', channel: 'TripAI Calendar', icon: 'calendar-check', duration: 2000,
    description: `Test drive confirmed for ${tomorrow} at 2:00 PM.`,
    detail: `Vehicle: ${carName}, ${car.color}, VIN ${car.vin}. Reminder SMS scheduled for 8 AM.` },
  { id: 'f8', title: 'Deal Closed', channel: 'TripAI CRM', icon: 'trophy', duration: 2500,
    description: `Jordan buys the ${carName}: ${money(dealValue)} deal closed.`,
    detail: `Total cycle time: 18 hours. Source: Meta → NEO CONNECT. Commission: ${money(commission)}.` },
];

const neoSteps: DemoStep[] = [
  { id: 'n1', title: 'Meta Lead Form Submitted', channel: 'Meta Ads', icon: 'megaphone', duration: 2000,
    description: `${customer} submits an inquiry via a Meta Ad lead form.`,
    detail: `Lead data: ${customer}, interested in the ${carName}, budget ${money(dealValue + 1600)}. Meta form ID: lead-fb-29441.` },
  { id: 'n2', title: 'TripAI Sends Data → NEO CONNECT', channel: 'TripAI → NEO', icon: 'zap', duration: 2500,
    description: 'TripAI formats the lead and pushes it to NEO CONNECT CRM via API.',
    detail: 'TripAI sends lead data TO NEO CRM (it does not replace it). NEO receives name, email, phone, vehicle interest, ad source and lead score 87/100. Response: 200 OK in 0.4 s.' },
  { id: 'n3', title: 'NEO CONNECT Assigns Lead', channel: 'NEO CONNECT', icon: 'database', duration: 2000,
    description: `NEO CRM routes the lead to top performer ${rep.name}.`,
    detail: `NEO routing engine: ${rep.name} (${rep.region}, ${rep.conversionRate}% conversion) assigned. Lead ID: NEO-29441. Stage: New Lead. Priority: HIGH.` },
  { id: 'n4', title: 'NEO Triggers Follow-up Task', channel: 'NEO CONNECT', icon: 'calendar-check', duration: 2000,
    description: `NEO CONNECT creates a 90-second follow-up task for ${repFirst}.`,
    detail: `Task: "Call ${customer} within 90 seconds." SMS template pre-loaded. TripAI suggestion: "Mention the ${car.color} ${car.model} in stock."` },
  { id: 'n5', title: 'Lead Pipeline Updated', channel: 'NEO CONNECT', icon: 'trophy', duration: 1500,
    description: 'Jordan moves from "New" to "Contacted" in the NEO pipeline.',
    detail: `TripAI syncs the status back to the dashboard (two-way sync). ${repFirst}'s note: "Very interested, scheduling a test drive."` },
];

const cdkSteps: DemoStep[] = [
  { id: 'c1', title: 'Customer Requests Vehicle Info', channel: 'TripAI Chat', icon: 'message-circle', duration: 1500,
    description: `Jordan asks: "Do you have a ${car.color} ${car.model} in stock?"`,
    detail: 'The AI Assistant receives the lookup request and queries the CDK DMS inventory feed.' },
  { id: 'c2', title: 'CDK DMS Inventory Query', channel: 'CDK DMS Integration', icon: 'database', duration: 2500,
    description: 'TripAI pulls live vehicle data from the CDK Global DMS feed.',
    detail: `CDK DMS Integration: vehicle pulled from the CDK inventory feed. Query: make=${car.make}, model=${car.model}, color=${car.color}.` },
  { id: 'c3', title: 'Vehicle Match Found', channel: 'CDK → TripAI', icon: 'truck', duration: 2000,
    description: `CDK returns: ${carName}, ${car.color}, VIN ${car.vin}.`,
    detail: `MSRP: ${money(car.msrp)} · Price: ${money(car.price)} · Days on lot: ${car.daysOnLot} · Status: Available · Features: ${car.features.slice(0, 4).join(', ')}.` },
  { id: 'c4', title: 'Vehicle Reserved in CDK', channel: 'TripAI → CDK DMS', icon: 'zap', duration: 2000,
    description: `${repFirst} marks the vehicle as "Reserved", and CDK updates immediately.`,
    detail: 'Status: Available → Reserved in 1.1 seconds. Every salesperson sees the change, so it cannot be double-booked.' },
  { id: 'c5', title: 'Inventory Sync Confirmed', channel: 'CDK Sync Complete', icon: 'trophy', duration: 1500,
    description: `The dashboard now shows ${kpiData.availableCount - 1} available vehicles (1 newly reserved).`,
    detail: 'CDK DMS ↔ TripAI sync is two-way and real time. CARFAX report attached. F&I pre-qualification queued.' },
];

const amazonSteps: DemoStep[] = [
  { id: 'a1', title: 'AI Initiates Outbound Contact', channel: 'Amazon Connect', icon: 'zap', duration: 1500,
    description: 'TripAI schedules automated outreach: call, then SMS, then email.',
    detail: `Amazon Connect workflow triggered for ${customer}: 1) phone call, 2) SMS if no answer, 3) email follow-up.` },
  { id: 'a2', title: 'Call Initiated via Amazon Connect', channel: 'Amazon Connect — Call', icon: 'phone', duration: 3000,
    description: `Amazon Connect places a call to ${customer} (+1-555-0192).`,
    detail: `Caller ID: MEI Group (local number). IVR: "Hi Jordan, this is TripAI calling for MEI Group about your ${car.model} inquiry." Routed to ${rep.name}. Duration: 6:42. AI transcription on.` },
  { id: 'a3', title: 'SMS Sent via Amazon Connect', channel: 'Amazon Connect — SMS', icon: 'message-circle', duration: 2000,
    description: `Automated SMS: "Hi Jordan, your ${car.model} is ready!"`,
    detail: `"Hi Jordan! ${repFirst} from MEI Group here. Your ${carName} in ${car.color} is ready for a test drive. Reply YES to confirm tomorrow at 2 PM." Delivered.` },
  { id: 'a4', title: 'Email Sent via Amazon Connect', channel: 'Amazon Connect — Email', icon: 'reply', duration: 2000,
    description: 'Follow-up email with vehicle photos and pricing.',
    detail: `Subject: "Your ${carName} is waiting — MEI Group." Includes photos, price ${money(car.price)}, financing at 4.9% APR and a booking link.` },
  { id: 'a5', title: 'Customer Responds — Appointment Booked', channel: 'Amazon Connect — Confirmed', icon: 'calendar-check', duration: 2000,
    description: 'Jordan texts "YES", and Amazon Connect books the appointment.',
    detail: `TripAI creates the appointment for ${tomorrow} at 2:00 PM. Confirmation SMS sent, reminder at 8 AM, NEO CONNECT updated, CDK vehicle flagged "Pre-sold".` },
];

export const stepsByMode: Record<DemoMode, DemoStep[]> = { full: fullSteps, neo: neoSteps, cdk: cdkSteps, amazon: amazonSteps };
