// ─── TripAI Mock Data ───────────────────────────────────────────────────────
// All data is synthetic. It is generated from a fixed seed, so every page load (and every
// screen) shows the same numbers, and the KPIs below are calculated from these records.
// Names, emails and phone numbers are fictional (example.com, 555-01xx).

export type SalespersonStatus = 'active' | 'break' | 'with-customer' | 'offline';
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'lost';
export type VehicleStatus = 'available' | 'reserved' | 'sold' | 'service';
export type AppointmentType = 'test-drive' | 'delivery' | 'service' | 'consultation';

export interface Salesperson {
  id: string;
  name: string;
  status: SalespersonStatus;
  salesMTD: number;
  salesYTD: number;
  leadsAssigned: number;
  conversionRate: number;
  avgDealValue: number;
  phone: string;
  email: string;
  region: string;
  rank: number;
  /** Appointments of this month that already took place, and how many customers did not come. */
  appointmentsMTD: number;
  noShowsMTD: number;
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  trim: string;
  color: string;
  vin: string;
  price: number;
  msrp: number;
  /** What the dealer paid for it, with the work to get it ready. */
  cost: number;
  /** What it would bring today at a wholesale auction (Cox MMR). */
  marketValue: number;
  mileage: number;
  status: VehicleStatus;
  category: string;
  fuelType: string;
  transmission: string;
  daysOnLot: number;
  features: string[];
}

export interface Lead {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  source: string;
  status: LeadStatus;
  vehicleInterest: string;
  assignedTo: string;
  createdAt: string;
  lastContact: string;
  score: number;
  notes: string;
  budget: number;
  /** Minutes from the inquiry to our first answer; null while nobody has answered. */
  firstReplyMinutes: number | null;
}

export interface Appointment {
  id: string;
  customerName: string;
  type: AppointmentType;
  date: string;
  time: string;
  salesperson: string;
  vehicle: string;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed' | 'no-show';
  phone: string;
  notes: string;
}

export interface Message {
  id: string;
  from: string;
  subject: string;
  preview: string;
  time: string;
  read: boolean;
  channel: 'email' | 'sms' | 'whatsapp' | 'amazon-connect';
  leadId?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Seeded pseudo-random generator (mulberry32): same sequence on every load. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = seeded(20261227);
const int = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));

/** A sequence of its own for each group of fields added later, so the older figures do not move. */
const statusRand = seeded(6021);
const costRand = seeded(4111);
const replyRand = seeded(7307);
const visitRand = seeded(1951);

/** YYYY-MM-DD in the user's local time zone (toISOString would give the UTC date). */
export function localDate(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function daysFrom(today: Date, offset: number): Date {
  const d = new Date(today);
  d.setDate(d.getDate() + offset);
  return d;
}

const fakePhone = (i: number) => `+1 (214) 555-01${String(i % 100).padStart(2, '0')}`;

const TODAY = new Date();

// ─── Salespeople ─────────────────────────────────────────────────────────────

const firstNames = ['James','Maria','Carlos','Aisha','David','Priya','Marco','Sarah','Kevin','Fatima','Tyler','Yuki','Andre','Elena','Omar','Lisa','Raj','Natalie','Chris','Leila','Brandon','Sofia','Marcus','Hannah','Diego'];
const lastNames = ['Thompson','Rodriguez','Chen','Johnson','Williams','Patel','Kim','Davis','Martinez','Wilson','Anderson','Taylor','Brown','Garcia','Lee','White','Harris','Clark','Lewis','Robinson','Walker','Hall','Young','Allen','Scott'];

function makeSalesperson(i: number): Salesperson {
  const statuses: SalespersonStatus[] = ['active','active','active','with-customer','break','offline'];
  const regions = ['Northeast','Southeast','Midwest','Southwest','West Coast'];
  // Pair first and last names with different strides so all 45 names are unique.
  const first = firstNames[i % firstNames.length];
  const last = lastNames[(i * 7 + (i >= firstNames.length ? 3 : 0)) % lastNames.length];
  return {
    id: `sp-${i + 1}`,
    name: `${first} ${last}`,
    status: statuses[i % statuses.length],
    salesMTD: int(2, 16),
    salesYTD: int(20, 199),
    leadsAssigned: int(1, 12),
    conversionRate: Math.round((15 + rand() * 35) * 10) / 10,
    avgDealValue: int(28000, 52999),
    phone: fakePhone(i),
    email: `${first.toLowerCase()}.${last.toLowerCase()}@example.com`,
    region: regions[i % regions.length],
    rank: 0, // set below from sales MTD
    appointmentsMTD: 0, // set below, there are at least as many as sales
    noShowsMTD: 0,
  };
}

export const salespeople: Salesperson[] = Array.from({ length: 45 }, (_, i) => makeSalesperson(i));
[...salespeople].sort((a, b) => b.salesMTD - a.salesMTD || b.conversionRate - a.conversionRate)
  .forEach((sp, i) => { sp.rank = i + 1; });
for (const sp of salespeople) {
  sp.noShowsMTD = Math.floor(visitRand() * 7);
  sp.appointmentsMTD = sp.salesMTD + sp.noShowsMTD + 2 + Math.floor(visitRand() * 9);
}

/** The top performer by units sold this month; the Live Demo story uses this person. */
export const topPerformer: Salesperson = salespeople.reduce((best, sp) => (sp.rank < best.rank ? sp : best));

// ─── Vehicles ────────────────────────────────────────────────────────────────

const VEHICLES = 354;

const vehicleData = [
  { make: 'Toyota', model: 'Camry', category: 'Sedan', basePrice: 28000 },
  { make: 'Toyota', model: 'RAV4', category: 'SUV', basePrice: 32000 },
  { make: 'Toyota', model: 'Highlander', category: 'SUV', basePrice: 42000 },
  { make: 'Ford', model: 'F-150', category: 'Truck', basePrice: 38000 },
  { make: 'Ford', model: 'Explorer', category: 'SUV', basePrice: 36000 },
  { make: 'Ford', model: 'Mustang', category: 'Sports', basePrice: 44000 },
  { make: 'Honda', model: 'Accord', category: 'Sedan', basePrice: 29000 },
  { make: 'Honda', model: 'CR-V', category: 'SUV', basePrice: 31000 },
  { make: 'Chevrolet', model: 'Silverado', category: 'Truck', basePrice: 40000 },
  { make: 'Chevrolet', model: 'Equinox', category: 'SUV', basePrice: 30000 },
  { make: 'BMW', model: '3 Series', category: 'Luxury', basePrice: 48000 },
  { make: 'BMW', model: 'X5', category: 'Luxury SUV', basePrice: 68000 },
  { make: 'Mercedes', model: 'C-Class', category: 'Luxury', basePrice: 52000 },
  { make: 'Mercedes', model: 'GLE', category: 'Luxury SUV', basePrice: 72000 },
  { make: 'Tesla', model: 'Model 3', category: 'EV', basePrice: 42000 },
  { make: 'Tesla', model: 'Model Y', category: 'EV', basePrice: 52000 },
  { make: 'Hyundai', model: 'Tucson', category: 'SUV', basePrice: 29000 },
  { make: 'Kia', model: 'Telluride', category: 'SUV', basePrice: 36000 },
];

const colors = ['Midnight Black','Pearl White','Silver Metallic','Sapphire Blue','Ruby Red','Champagne Gold','Graphite Gray','Forest Green'];
const trims = ['Base','Sport','Limited','Premium','Platinum','XLT','EX','SE'];
const fuels = ['Gasoline','Hybrid','Electric','Diesel'];
const transmissions = ['Automatic','Manual','CVT','Dual-Clutch'];
const featurePool = ['Heated Seats','Sunroof','Navigation','Apple CarPlay','Android Auto','Blind Spot Monitor','Lane Assist','Adaptive Cruise','360 Camera','Wireless Charging','Premium Audio','Ventilated Seats','Heads-Up Display','Remote Start'];

/** 17-character demo VIN using only valid VIN characters (no I, O or Q). */
function demoVin(i: number, year: number): string {
  const letters = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  const yearCode = year === 2025 ? 'S' : 'R'; // VIN model-year codes: R = 2024, S = 2025
  return `1TRPD5${letters[i % letters.length]}${(i * 3) % 10}0${yearCode}M${String(100000 + i).slice(-6)}`;
}

/** Half of the cars are available. Shuffled, so every model has some of each status. */
const vehicleStatuses: VehicleStatus[] = Array.from({ length: VEHICLES }, (_, i) => (['available','available','available','reserved','sold','service'] as const)[i % 6]);
for (let k = vehicleStatuses.length - 1; k > 0; k--) {
  const j = Math.floor(statusRand() * (k + 1));
  [vehicleStatuses[k], vehicleStatuses[j]] = [vehicleStatuses[j], vehicleStatuses[k]];
}

function makeVehicle(i: number): Vehicle {
  const base = vehicleData[i % vehicleData.length];
  const price = base.basePrice + int(-2000, 5999);
  const year = 2024 + int(0, 1);
  const pool = [...featurePool];
  for (let k = pool.length - 1; k > 0; k--) { const j = int(0, k); [pool[k], pool[j]] = [pool[j], pool[k]]; }
  return {
    id: `v-${i + 1}`,
    make: base.make,
    model: base.model,
    year,
    trim: trims[i % trims.length],
    color: colors[i % colors.length],
    vin: demoVin(i, year),
    price,
    msrp: price + int(500, 3499),
    cost: Math.round(price * (0.86 + costRand() * 0.1)),
    marketValue: Math.round(price * (0.86 + costRand() * 0.12)),
    mileage: int(0, 14999),
    status: vehicleStatuses[i],
    category: base.category,
    fuelType: base.category === 'EV' ? 'Electric' : fuels[i % fuels.length],
    transmission: transmissions[i % transmissions.length],
    daysOnLot: int(0, 89),
    features: pool.slice(0, int(3, 8)),
  };
}

export const vehicles: Vehicle[] = Array.from({ length: VEHICLES }, (_, i) => makeVehicle(i));

// ─── Leads ───────────────────────────────────────────────────────────────────

const leadSources = ['Meta Ads','Google Ads','NEO CONNECT','Walk-in','Referral','Website','Phone','Amazon Ads','Instagram','LinkedIn'];
const leadStatuses: LeadStatus[] = ['new','new','contacted','contacted','qualified','proposal','won','lost'];
const customerFirstNames = ['Alex','Jordan','Morgan','Taylor','Casey','Riley','Avery','Quinn','Drew','Blake','Cameron','Reese','Skyler','Peyton','Finley','Rowan'];
const customerLastNames = ['Mitchell','Cooper','Phillips','Reed','Bailey','Carter','Moore','Evans','Collins','Stewart','Morris','Kelly','Ward','Cox','Howard'];

function makeLead(i: number): Lead {
  const sp = salespeople[i % salespeople.length];
  const v = vehicles[(i * 5) % vehicles.length];
  const daysAgo = int(0, 29);
  const created = daysFrom(TODAY, -daysAgo);
  const lastContact = daysFrom(created, int(0, daysAgo));
  // 16 x 15 name lists give 240 unique pairs, so all 128 customers have distinct names.
  const first = customerFirstNames[i % customerFirstNames.length];
  const last = customerLastNames[(i + Math.floor(i / customerFirstNames.length)) % customerLastNames.length];
  return {
    id: `lead-${i + 1}`,
    customerName: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${i + 1}@example.com`,
    phone: fakePhone(i + 50),
    source: leadSources[i % leadSources.length],
    status: leadStatuses[i % leadStatuses.length],
    vehicleInterest: `${v.year} ${v.make} ${v.model}`,
    assignedTo: sp.name,
    createdAt: localDate(created),
    lastContact: localDate(lastContact),
    score: int(60, 99),
    notes: 'Customer expressed strong interest. Follow-up scheduled.',
    budget: int(25000, 64999),
    firstReplyMinutes: null, // set below, once it is known who is still waiting
  };
}

export const leads: Lead[] = Array.from({ length: 128 }, (_, i) => makeLead(i));

// ─── Appointments ─────────────────────────────────────────────────────────────

const apptTypes: AppointmentType[] = ['test-drive','test-drive','consultation','delivery','service'];
const times = ['9:00 AM','10:00 AM','10:30 AM','11:00 AM','1:00 PM','1:30 PM','2:00 PM','3:00 PM','3:30 PM','4:00 PM'];
const apptStatuses: Appointment['status'][] = ['confirmed','confirmed','pending','completed'];

function makeAppointment(i: number): Appointment {
  const lead = leads[(i * 3) % leads.length];
  const v = vehicles[(i * 11) % vehicles.length];
  // The first 8 are today; the rest spread over the next two weeks (and the last two days).
  const offset = i < 8 ? 0 : int(-2, 13);
  return {
    id: `appt-${i + 1}`,
    customerName: lead.customerName,
    type: apptTypes[i % apptTypes.length],
    date: localDate(daysFrom(TODAY, offset)),
    time: times[i % times.length],
    salesperson: lead.assignedTo,
    vehicle: `${v.year} ${v.make} ${v.model} ${v.trim}`,
    status: offset < 0 ? (i % 3 === 0 ? 'no-show' : 'completed') : offset > 0 ? (i % 3 === 0 ? 'pending' : 'confirmed') : apptStatuses[i % apptStatuses.length],
    phone: lead.phone,
    notes: 'Customer confirmed via SMS. Vehicle prepped and ready.',
  };
}

export const appointments: Appointment[] = Array.from({ length: 24 }, (_, i) => makeAppointment(i));

// ─── Messages ────────────────────────────────────────────────────────────────

const channels: Message['channel'][] = ['email','sms','whatsapp','amazon-connect'];
/** The car in a subject is always the one the customer wants. */
const subjects: (string | ((car: string) => string))[] = [
  car => `Interested in the ${car}`,
  'Question about financing options',
  car => `Test drive request - ${car}`,
  'Trade-in inquiry for my Honda Accord',
  car => `Is the ${car} still available?`,
  'Following up on yesterday\'s visit',
  car => `Pricing on the ${car}`,
  car => `Need more info on the ${car}`,
  'Referral from a friend',
  'Saw your ad on Meta - interested!',
  'Want to schedule a test drive ASAP',
  'What\'s the best deal you can offer?',
];

function makeMessage(i: number): Message {
  const lead = leads[i % leads.length];
  const daysAgo = int(0, 6);
  const subject = subjects[i % subjects.length];
  return {
    id: `msg-${i + 1}`,
    from: lead.customerName,
    subject: typeof subject === 'string' ? subject : subject(lead.vehicleInterest),
    preview: 'Hi, I saw your listing and I\'m very interested. Can we discuss options?',
    time: daysAgo === 0 ? `${int(1, 12)}h ago` : `${daysAgo}d ago`,
    read: i > 3,
    channel: channels[i % channels.length],
    leadId: lead.id,
  };
}

export const messages: Message[] = Array.from({ length: 32 }, (_, i) => makeMessage(i));

// Each salesperson has a usual pace, from a couple of minutes to a few hours, and every reply varies around it.
const pace = new Map(salespeople.map(sp => [sp.name, 3 * 60 ** replyRand()]));
const unread = new Set(messages.filter(m => !m.read).map(m => m.leadId));
for (const lead of leads) {
  const minutes = Math.max(1, Math.round((pace.get(lead.assignedTo) ?? 30) * (0.5 + replyRand() * 1.2)));
  lead.firstReplyMinutes = unread.has(lead.id) && lead.status === 'new' ? null : minutes;
}

// ─── KPI Summary (calculated from the records above) ─────────────────────────

const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
const vehiclesSoldMTD = sum(salespeople.map(s => s.salesMTD));
const totalRevenueMTD = sum(salespeople.map(s => s.salesMTD * s.avgDealValue));
const todayStr = localDate(TODAY);

export const kpiData = {
  totalRevenueMTD,
  totalRevenueYTD: sum(salespeople.map(s => s.salesYTD * s.avgDealValue)),
  vehiclesSoldMTD,
  vehiclesSoldYTD: sum(salespeople.map(s => s.salesYTD)),
  avgDealValue: Math.round(totalRevenueMTD / Math.max(1, vehiclesSoldMTD)),
  leadsThisMonth: leads.length,
  conversionRate: Math.round((sum(salespeople.map(s => s.conversionRate)) / salespeople.length) * 10) / 10,
  activeSalespeople: salespeople.length,
  activeNow: salespeople.filter(s => s.status === 'active').length,
  inventoryCount: vehicles.length,
  availableCount: vehicles.filter(v => v.status === 'available').length,
  appointmentsToday: appointments.filter(a => a.date === todayStr).length,
  testDrivesToday: appointments.filter(a => a.date === todayStr && a.type === 'test-drive').length,
  newLeadsToday: leads.filter(l => l.createdAt === todayStr).length,
};

// ─── Chart Data ───────────────────────────────────────────────────────────────

const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

/** Last 12 months, ending with the current month, whose figures equal the MTD KPIs. */
export const monthlySalesData = Array.from({ length: 12 }, (_, k) => {
  const d = new Date(TODAY.getFullYear(), TODAY.getMonth() - 11 + k, 1);
  if (k === 11) return { month: monthNames[d.getMonth()], sales: vehiclesSoldMTD, revenue: totalRevenueMTD };
  // Last month is set so the demo tells a growth story: +12.5% units and +18.2% revenue this month.
  if (k === 10) return { month: monthNames[d.getMonth()], sales: Math.round(vehiclesSoldMTD / 1.125), revenue: Math.round(totalRevenueMTD / 1.182) };
  const sales = Math.round(vehiclesSoldMTD * (0.8 + rand() * 0.45));
  return { month: monthNames[d.getMonth()], sales, revenue: sales * kpiData.avgDealValue };
});

/** Share of leads by source (top 5 sources, the rest grouped as Other), in percent. */
export const leadSourceData = (() => {
  const counts = new Map<string, number>();
  for (const l of leads) counts.set(l.source, (counts.get(l.source) ?? 0) + 1);
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 5);
  const other = sum(sorted.slice(5).map(([, n]) => n));
  const rows = [...top, ...(other ? [['Other', other] as [string, number]] : [])];
  return rows.map(([name, n]) => ({ name, value: Math.round((n / leads.length) * 100) }));
})();

/** Vehicle count per category, largest first. */
export const inventoryByCategory = (() => {
  const counts = new Map<string, number>();
  for (const v of vehicles) counts.set(v.category, (counts.get(v.category) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([category, count]) => ({ category, count }));
})();
