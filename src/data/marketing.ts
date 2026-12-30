// Ad campaigns shown in the Marketing Center (synthetic figures).

export interface Campaign {
  id: string; name: string; platform: string; status: 'active'|'paused'|'draft'|'completed';
  budget: number; spent: number; impressions: number; clicks: number; leads: number; cpl: number; startDate: string;
  /** Cars sold to its leads, and what those cars left before paying for the ads. */
  sales: number; carProfit: number;
}

export const campaigns: Campaign[] = [
  { id:'1', name:'Toyota RAV4 — Northeast Spring',  platform:'Meta',         status:'active',    budget:5000, spent:3240, impressions:142800, clicks:4570, leads:34, cpl:95,  startDate:'2025-05-01', sales:4, carProfit:6800 },
  { id:'2', name:'BMW X5 Luxury Campaign',           platform:'Google',       status:'active',    budget:8000, spent:5610, impressions:89200,  clicks:2140, leads:18, cpl:311, startDate:'2025-04-15', sales:5, carProfit:19500 },
  { id:'3', name:'Ford F-150 Truck Owners',          platform:'Meta',         status:'active',    budget:4500, spent:2890, impressions:198400, clicks:6720, leads:29, cpl:99,  startDate:'2025-05-10', sales:4, carProfit:8000 },
  { id:'4', name:'Tesla EV Lead Gen',                platform:'Google',       status:'paused',    budget:6000, spent:1200, impressions:44000,  clicks:980,  leads:8,  cpl:150, startDate:'2025-05-18', sales:0, carProfit:0 },
  { id:'5', name:'NEO CONNECT Retargeting',          platform:'NEO CONNECT',  status:'active',    budget:3000, spent:1800, impressions:62000,  clicks:3100, leads:22, cpl:81,  startDate:'2025-05-05', sales:1, carProfit:1500 },
  { id:'6', name:'Mercedes GLE Instagram',           platform:'Instagram',    status:'active',    budget:3500, spent:2100, impressions:115000, clicks:3450, leads:15, cpl:140, startDate:'2025-04-28', sales:2, carProfit:9200 },
  { id:'7', name:'Amazon Conquest Campaign',         platform:'Amazon',       status:'active',    budget:7000, spent:4200, impressions:320000, clicks:8900, leads:41, cpl:102, startDate:'2025-05-01', sales:3, carProfit:6000 },
  { id:'8', name:'Trade-In Leads — All Makes',       platform:'Meta',         status:'completed', budget:2500, spent:2500, impressions:78000,  clicks:2340, leads:19, cpl:131, startDate:'2025-04-01', sales:3, carProfit:5400 },
];

export const facebookCampaigns = [
  { id:'fb1', name:'2025 Toyota RAV4 — Lead Gen',     status:'active',   impressions:142800, reach:98400,  clicks:4570, ctr:3.20, cpl:95,  leads:34, spend:3240, objective:'Lead Generation' },
  { id:'fb2', name:'Ford F-150 Truck Conquest',       status:'active',   impressions:198400, reach:134200, clicks:6720, ctr:3.39, cpl:99,  leads:29, spend:2890, objective:'Lead Generation' },
  { id:'fb3', name:'Trade-In Value — All Makes',      status:'completed',impressions:78000,  reach:52100,  clicks:2340, ctr:3.00, cpl:131, leads:19, spend:2500, objective:'Traffic' },
  { id:'fb4', name:'MEI Group Brand Awareness',       status:'active',   impressions:310000, reach:201000, clicks:3100, ctr:1.00, cpl:0,   leads:0,  spend:1200, objective:'Brand Awareness' },
  { id:'fb5', name:'Summer SUV Clearance Event',      status:'paused',   impressions:44000,  reach:31000,  clicks:880,  ctr:2.00, cpl:150, leads:6,  spend:900,  objective:'Lead Generation' },
];

/** An ad the way customers see it. The ones that are not live wait for the manager. */
export interface AdPreview { vehicle: string; price: string; features: string; cta: string; live: boolean }

export const adPreviews: AdPreview[] = [
  { vehicle: '2025 Toyota RAV4 XLE', price: '$37,400', features: 'Heated Seats · Sunroof · Apple CarPlay', cta: 'Get your price', live: true },
  { vehicle: '2025 Ford F-150 XLT', price: '$42,100', features: 'Tow Package · 360 Camera · Remote Start', cta: 'Book a test drive', live: true },
  { vehicle: '2024 BMW X5 xDrive40i', price: '$67,500', features: 'Luxury · Premium Audio · Heads-Up Display', cta: 'Learn more', live: false },
];
