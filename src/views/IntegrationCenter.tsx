import React, { useState } from 'react';
import { CheckCircle, Settings, RefreshCw, AlertCircle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { demoToast } from '../components/ui/toast';
import { useEscapeKey } from '../components/ui/useEscapeKey';

interface Integration {
  id:string; name:string; description:string; status:'connected'|'disconnected'|'syncing';
  lastSync:string; dataPoints:string; icon:string; color:string;
  stats:{ label:string; value:string }[];
  features:string[];
}

const coreIntegrations: Integration[] = [
  { id:'activtrak', name:'ActivTrak', description:'Employee activity and productivity analytics for every salesperson. Daily app usage, active vs idle time, and alerts.', status:'connected', lastSync:'3 min ago', dataPoints:'45 users tracked', icon:'???', color:'#C0392B', stats:[{label:'Users Tracked',value:'45'},{label:'Avg Productivity',value:'72%'},{label:'Alerts Today',value:'Live'},{label:'Data',value:'Synthetic'}], features:['Daily activity','App usage','Productivity score','Idle time','Manager alerts'] },
  { id:'neo',    name:'NEO CONNECT',    description:'Real-time CRM sync, lead routing, and pipeline automation. TripAI sends lead data TO NEO CRM.',       status:'connected',    lastSync:'2 min ago',  dataPoints:'12,840 records',  icon:'⚡', color:'#C0392B',  stats:[{label:'Leads Synced',value:'128'},{label:'Response',value:'<90s'},{label:'Uptime',value:'99.9%'},{label:'API Calls/Day',value:'4,200'}],  features:['Lead auto-routing','Real-time sync','Pipeline automation','Smart notifications','Bidirectional data flow'] },
  { id:'meta',   name:'Meta Ads',       description:'Facebook & Instagram campaigns with lead form integration and audience targeting.',       status:'connected',    lastSync:'5 min ago',  dataPoints:'8 campaigns',    icon:'📘', color:'#4267B2',  stats:[{label:'Active Campaigns',value:'5'},{label:'Total Spend',value:'$9.3K'},{label:'Leads',value:'82'},{label:'Avg CPL',value:'$113'}],  features:['Lead Forms','Custom Audiences','Dynamic Ads','Conversion Tracking'] },
  { id:'amazon', name:'Amazon Connect', description:'Cloud contact center — calls, SMS, email, and AI call analysis. Full automated outreach sequences.',        status:'connected',    lastSync:'Real-time',  dataPoints:'24 agents',      icon:'🟡', color:'#B45309',  stats:[{label:'Agents',value:'24'},{label:'Avg Handle Time',value:'4:32'},{label:'CSAT',value:'4.6/5'},{label:'Calls Today',value:'47'}],  features:['IVR Routing','Call Recording','AI Transcription','SMS Automation','Email Sequences'] },
  { id:'cdk',    name:'CDK Global (DMS)', description:'Dealer Management System — real-time vehicle inventory feed, F&I, and vehicle records. All 354 vehicles sync live.',  status:'connected',    lastSync:'1 min ago',  dataPoints:'354 vehicles',   icon:'🚗', color:'#6B4FA0',  stats:[{label:'Vehicles',value:'354'},{label:'F&I Records',value:'1,128'},{label:'Contracts',value:'94 MTD'},{label:'Sync Speed',value:'Real-time'}],  features:['Live Inventory Feed','F&I Management','Vehicle Pricing','Compliance','Status Tracking'] },
  { id:'google', name:'Google Ads',     description:'Search & display advertising with conversion tracking and smart bidding.',          status:'connected',    lastSync:'8 min ago',  dataPoints:'3 campaigns',    icon:'🔍', color:'#1D6FA4',  stats:[{label:'Campaigns',value:'3'},{label:'Impressions',value:'133K'},{label:'Clicks',value:'3.1K'},{label:'CTR',value:'2.3%'}],  features:['Search Ads','Display Ads','Smart Bidding','Remarketing'] },
  { id:'insta',  name:'Instagram',      description:'Visual marketing and story-based lead capture for automotive audiences.',                  status:'connected',    lastSync:'12 min ago', dataPoints:'2 campaigns',    icon:'📸', color:'#E1306C',  stats:[{label:'Reach',value:'115K'},{label:'Engagement',value:'3.0%'},{label:'Story Views',value:'28K'},{label:'Leads',value:'15'}],  features:['Stories Ads','Reel Ads','Lead Gen Forms','Influencer Tracking'] },
  { id:'carfax', name:'CARFAX',         description:'Vehicle history reports and market value data for all 354 vehicles.',                  status:'connected',    lastSync:'1 hr ago',   dataPoints:'354 VIN reports',icon:'📋', color:'#E8A020',  stats:[{label:'Reports',value:'354'},{label:'Clean History',value:'89%'},{label:'Avg Value',value:'$38.4K'},{label:'Recalls',value:'7'}],  features:['Vehicle History','Market Value','Accident Reports','Recall Alerts'] },
  { id:'fin',    name:'RouteOne',       description:'Multi-lender financing platform for deal submissions and credit bureau pulls.',           status:'disconnected', lastSync:'Never',      dataPoints:'—',              icon:'💳', color:'#2D8653',  stats:[{label:'Lenders',value:'12+'},{label:'Approval Rate',value:'N/A'},{label:'Avg APR',value:'N/A'},{label:'Status',value:'Off'}],  features:['Multi-lender Submit','Credit Bureau','F&I Products','eContracting'] },
];

const wholesaleIntegrations: Integration[] = [
  { id:'coxmmr',     name:'Cox MMR',        description:'Market value and MMR (Manheim Market Report) pricing data for trade-ins and wholesale vehicles.',    status:'connected',    lastSync:'15 min ago', dataPoints:'354 MMR values',  icon:'📊', color:'#1D6FA4',  stats:[{label:'MMR Reports',value:'354'},{label:'Avg MMR',value:'$36.2K'},{label:'Trade-in Accuracy',value:'97%'},{label:'Updates',value:'Daily'}],      features:['MMR Pricing','Trade-in Valuation','Wholesale Pricing','Market Trends','Condition Adjustments'] },
  { id:'marketchk',  name:'MarketCheck',    description:'Live market listings and competitive pricing intelligence across all dealers and regions.',           status:'connected',    lastSync:'30 min ago', dataPoints:'12,400 listings', icon:'🔎', color:'#2D8653',  stats:[{label:'Live Listings',value:'12.4K'},{label:'Competitor Dealers',value:'84'},{label:'Price Delta',value:'-$1,200'},{label:'Regions',value:'All US'}],  features:['Competitive Pricing','Live Market Data','Days on Market','Price History','Market Share'] },
  { id:'craigslist', name:'Craigslist',      description:'Vehicle listing syndication — post inventory to Craigslist automatically for broader reach.',         status:'connected',    lastSync:'2 hrs ago',  dataPoints:'48 active listings',icon:'📌', color:'#B45309',  stats:[{label:'Active Listings',value:'48'},{label:'Views/Day',value:'340'},{label:'Leads',value:'12 MTD'},{label:'Avg CPL',value:'$0'}],               features:['Auto-post Inventory','Listing Templates','Photo Upload','Price Updates','De-duplication'] },
  { id:'acv',        name:'ACV Auctions',    description:'Wholesale vehicle sourcing platform — buy and sell vehicles at digital auctions in real time.',       status:'connected',    lastSync:'10 min ago', dataPoints:'Live auction feed', icon:'🏷️', color:'#E8503A',  stats:[{label:'Live Auctions',value:'142'},{label:'Avg Buy Price',value:'$28.4K'},{label:'Vehicles Won',value:'8 MTD'},{label:'Transport',value:'Integrated'}], features:['Live Auctions','Instant Offers','Condition Reports','Transport Integration','Floor Price Alerts'] },
  { id:'openlane',   name:'OPENLANE',        description:'Wholesale vehicle auctions and sourcing — formerly ADESA and TradeRev, now OPENLANE platform.',       status:'syncing',      lastSync:'Syncing…',   dataPoints:'Connecting…',      icon:'🏛️', color:'#6B4FA0',  stats:[{label:'Auction Lanes',value:'200+'},{label:'Vehicles/Week',value:'18K'},{label:'Avg Sale',value:'$31.5K'},{label:'Status',value:'Syncing'}],       features:['Digital Auctions','OVE (Online Vehicle Exchange)','Simulcast','Dealer Direct','Portfolio Services'] },
  { id:'dealersock', name:'DealerSocket',    description:'Additional DMS/CRM layer — F&I workflows and vehicle record management. Complements CDK data.',      status:'syncing',      lastSync:'Syncing…',   dataPoints:'354 vehicles',     icon:'🔧', color:'#888888',  stats:[{label:'Vehicles',value:'354'},{label:'F&I Records',value:'1,128'},{label:'Contracts',value:'94 MTD'},{label:'Status',value:'Syncing'}],      features:['Inventory Sync','F&I Management','Vehicle Pricing','Compliance'] },
];

export const IntegrationCenter: React.FC = () => {
  const [selected, setSelected] = useState<Integration|null>(null);
  useEscapeKey(() => setSelected(null), selected !== null);
  const [syncing, setSyncing] = useState<string|null>(null);

  const triggerSync = (id:string) => { setSyncing(id); setTimeout(()=>setSyncing(null), 2500); };

  const statusStyles = {
    connected:    { color:'#2D8653', bg:'#EBF5EE', border:'#BDE3CB', label:'Connected',    icon:<CheckCircle size={12}/> },
    disconnected: { color:'#C0392B', bg:'#FDF1EF', border:'#F5C6BE', label:'Disconnected', icon:<AlertCircle size={12}/> },
    syncing:      { color:'#B45309', bg:'#FEF3C7', border:'#FCD34D', label:'Syncing',      icon:<RefreshCw  size={12}/> },
  };

  const allIntegrations = [...coreIntegrations, ...wholesaleIntegrations];
  const totalConnected = allIntegrations.filter(i=>i.status==='connected').length;
  const totalSyncing   = allIntegrations.filter(i=>i.status==='syncing').length;
  const totalDiscon    = allIntegrations.filter(i=>i.status==='disconnected').length;

  const renderIntegrationCard = (int: Integration) => {
    const isSyncing = syncing===int.id || int.status==='syncing';
    const ss = statusStyles[int.status];
    return (
      <Card key={int.id} hover onClick={() => setSelected(int)}>
        <div style={{ display:'flex', alignItems:'flex-start', gap:12, marginBottom:12 }}>
          <div style={{ width:44, height:44, borderRadius:10, background:`${int.color}10`, border:`1px solid ${int.color}25`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>{int.icon}</div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:14, fontWeight:600, color:'#1A1A1A', marginBottom:2 }}>{int.name}</div>
            <div style={{ fontSize:11, color:'#888', overflow:'hidden', textOverflow:'ellipsis', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical' }}>{int.description}</div>
          </div>
          <span style={{ fontSize:11, background:ss.bg, color:ss.color, padding:'3px 9px', borderRadius:20, border:`1px solid ${ss.border}`, fontWeight:600, display:'flex', alignItems:'center', gap:3, flexShrink:0 }}>
            {ss.icon} {ss.label}
          </span>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:8, marginBottom:10 }}>
          {int.stats.slice(0,4).map(s => (
            <div key={s.label} style={{ background:'#FAFAF9', border:'1px solid #F0EFED', borderRadius:7, padding:'6px 9px' }}>
              <div style={{ fontSize:10, color:'#888' }}>{s.label}</div>
              <div style={{ fontSize:13, fontWeight:700, color:int.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:11, color:'#BBBBBB' }}>
          <span>Last sync: {int.lastSync}</span>
          <div style={{ display:'flex', gap:5 }}>
            <button onClick={e => { e.stopPropagation(); triggerSync(int.id); }}
              style={{ background:'#fff', border:'1px solid #D6D3CD', borderRadius:7, padding:'4px 8px', color:'#555', cursor:'pointer', display:'flex', alignItems:'center', gap:3, fontSize:11, fontWeight:500, minHeight:36 }}>
              <RefreshCw size={10} className={isSyncing ? 'animate-spin' : ''}/> {isSyncing ? 'Syncing…' : 'Sync'}
            </button>
            <button onClick={e => { e.stopPropagation(); setSelected(int); }}
              style={{ background:'#fff', border:'1px solid #D6D3CD', borderRadius:7, padding:'4px 8px', color:'#555', cursor:'pointer', display:'flex', alignItems:'center', fontSize:11, minHeight:36 }}>
              <Settings size={10}/>
            </button>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
      {/* Summary */}
      <div className="responsive-grid-4" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14 }}>
        {[
          { label:'Total Integrations', value:allIntegrations.length, color:'#1D6FA4' },
          { label:'Connected',           value:totalConnected,         color:'#2D8653' },
          { label:'Syncing',             value:totalSyncing,           color:'#B45309' },
          { label:'Disconnected',        value:totalDiscon,            color:'#C0392B' },
        ].map(item => (
          <Card key={item.label}>
            <div style={{ fontSize:11, color:'#888', fontWeight:600, marginBottom:6, textTransform:'uppercase', letterSpacing:'0.04em' }}>{item.label}</div>
            <div style={{ fontSize:28, fontWeight:700, color:item.color }}>{item.value}</div>
          </Card>
        ))}
      </div>

      {/* NEO CONNECT hero */}
      <Card style={{ borderLeft:'4px solid #C0392B' }}>
        <div style={{ display:'flex', alignItems:'center', gap:16, flexWrap:'wrap' }}>
          <div style={{ width:52, height:52, borderRadius:12, background:'#FDF1EF', border:'1px solid #F5C6BE', display:'flex', alignItems:'center', justifyContent:'center', fontSize:24, flexShrink:0 }}>⚡</div>
          <div style={{ flex:1, minWidth:200 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4, flexWrap:'wrap' }}>
              <span style={{ fontSize:17, fontWeight:700, color:'#1A1A1A' }}>NEO CONNECT</span>
              <span style={{ fontSize:11, background:'#EBF5EE', color:'#2D8653', padding:'3px 10px', borderRadius:20, fontWeight:700, border:'1px solid #BDE3CB' }}>✓ CORE INTEGRATION</span>
            </div>
            <p style={{ fontSize:13, color:'#555', maxWidth:560, lineHeight:1.6 }}>
              NEO CONNECT is TripAI's primary CRM engine. TripAI sends lead data TO NEO CONNECT — it powers real-time lead routing, automated follow-ups, inventory sync, and the full customer journey from first ad click to closed deal.
            </p>
          </div>
          <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
            {[{ l:'Leads Synced',v:'128',c:'#C0392B' },{ l:'Uptime',v:'99.9%',c:'#2D8653' },{ l:'Response',v:'<90s',c:'#B45309' }].map(s => (
              <div key={s.l} style={{ textAlign:'center', background:'#FAFAF9', border:'1px solid #E8E6E2', borderRadius:8, padding:'10px 14px' }}>
                <div style={{ fontSize:18, fontWeight:700, color:s.c }}>{s.v}</div>
                <div style={{ fontSize:10, color:'#888' }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Core Integrations */}
      <div>
        <div style={{ fontSize:12, fontWeight:700, color:'#AAAAAA', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:12 }}>
          CORE INTEGRATIONS
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:14 }}>
          {coreIntegrations.map(renderIntegrationCard)}
        </div>
      </div>

      {/* Wholesale & Pricing Intelligence */}
      <div>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12, flexWrap:'wrap' }}>
          <div style={{ fontSize:12, fontWeight:700, color:'#AAAAAA', textTransform:'uppercase', letterSpacing:'0.08em' }}>
            WHOLESALE & PRICING INTELLIGENCE
          </div>
          <span style={{ fontSize:10, background:'#FEF3C7', color:'#B45309', padding:'3px 10px', borderRadius:20, border:'1px solid #FCD34D', fontWeight:600 }}>
            6 Integrations
          </span>
        </div>
        <div style={{ background:'#FEF3C7', border:'1px solid #FCD34D', borderRadius:8, padding:'10px 14px', marginBottom:14, fontSize:12, color:'#B45309', display:'flex', alignItems:'flex-start', gap:8 }}>
          <span style={{ flexShrink:0 }}>💡</span>
          <span>These integrations give MEI Group real-time market intelligence for trade-in pricing (Cox MMR), competitive listings (MarketCheck), vehicle syndication (Craigslist), and wholesale sourcing (ACV Auctions, OPENLANE).</span>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:14 }}>
          {wholesaleIntegrations.map(renderIntegrationCard)}
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.3)', zIndex:500, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}
          onClick={() => setSelected(null)}>
          <div role="dialog" aria-modal="true" aria-label="Details" onClick={e => e.stopPropagation()} style={{ background:'#fff', border:'1px solid #E8E6E2', borderRadius:12, padding:24, width:'100%', maxWidth:480, maxHeight:'85vh', overflow:'auto', animation:'bounce-in 0.3s ease', boxShadow:'0 20px 60px rgba(0,0,0,0.15)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:20 }}>
              <div style={{ width:50, height:50, borderRadius:12, background:`${selected.color}10`, border:`1px solid ${selected.color}25`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:24 }}>{selected.icon}</div>
              <div>
                <div style={{ fontSize:19, fontWeight:700, color:'#1A1A1A' }}>{selected.name}</div>
                <div style={{ fontSize:12, color:'#888' }}>{selected.dataPoints}</div>
              </div>
            </div>
            <p style={{ fontSize:13, color:'#555', marginBottom:18, lineHeight:1.6 }}>{selected.description}</p>
            <div className="responsive-charts" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:18 }}>
              {selected.stats.map(s => (
                <div key={s.label} style={{ background:'#FAFAF9', border:'1px solid #F0EFED', borderRadius:7, padding:'9px 12px' }}>
                  <div style={{ fontSize:10, color:'#888', textTransform:'uppercase', letterSpacing:'0.04em', marginBottom:2 }}>{s.label}</div>
                  <div style={{ fontSize:15, fontWeight:700, color:selected.color }}>{s.value}</div>
                </div>
              ))}
            </div>
            <div style={{ marginBottom:18 }}>
              <div style={{ fontSize:11, color:'#888', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.04em', marginBottom:8 }}>Features</div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                {selected.features.map(f => (
                  <span key={f} style={{ fontSize:11, background:`${selected.color}10`, color:selected.color, padding:'3px 10px', borderRadius:20, border:`1px solid ${selected.color}22` }}>✓ {f}</span>
                ))}
              </div>
            </div>
            <div style={{ display:'flex', gap:8 }}>
              {selected.status==='disconnected'
                ? <button onClick={() => demoToast('Connect integration')} style={{ flex:1, background:'#2D8653', color:'#fff', fontWeight:600, borderRadius:8, padding:'10px', border:'none', cursor:'pointer', fontSize:13, minHeight:44 }}>Connect Integration</button>
                : <button onClick={() => demoToast('Configure integration')} style={{ flex:1, background:'#fff', border:'1px solid #D6D3CD', color:'#555', fontWeight:500, borderRadius:8, padding:'10px', cursor:'pointer', fontSize:13, display:'flex', alignItems:'center', justifyContent:'center', gap:5, minHeight:44 }}><Settings size={13}/> Configure</button>
              }
              <button onClick={() => setSelected(null)} style={{ flex:1, background:'#fff', border:'1px solid #D6D3CD', color:'#555', fontWeight:500, borderRadius:8, padding:'10px', cursor:'pointer', fontSize:13, minHeight:44 }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
