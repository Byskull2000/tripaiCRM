import React, { useState, useEffect } from 'react';
import { X, Megaphone, MousePointer, Zap, MessageCircle, Reply, PhoneCall, CalendarCheck, Trophy, CheckCircle, Loader, Database, Truck, Phone } from 'lucide-react';
import { topPerformer, vehicles, kpiData, localDate } from '../data/mockData';
import { useEscapeKey } from './ui/useEscapeKey';

type IconName = 'megaphone' | 'mouse-pointer' | 'zap' | 'message-circle' | 'reply' | 'phone-call' | 'calendar-check' | 'trophy' | 'database' | 'truck' | 'phone';

interface DemoStep {
  id: string;
  title: string;
  description: string;
  channel: string;
  icon: IconName;
  duration: number; // ms
  detail: string;
}

const iconMap: Record<IconName, React.ReactNode> = {
  megaphone:        <Megaphone size={20} />,
  'mouse-pointer':  <MousePointer size={20} />,
  zap:              <Zap size={20} />,
  'message-circle': <MessageCircle size={20} />,
  reply:            <Reply size={20} />,
  'phone-call':     <PhoneCall size={20} />,
  'calendar-check': <CalendarCheck size={20} />,
  trophy:           <Trophy size={20} />,
  database:         <Database size={20} />,
  truck:            <Truck size={20} />,
  phone:            <Phone size={20} />,
};

const stepColors = ['#4267B2','#C0392B','#C0392B','#B45309','#2D8653','#E8503A','#2D8653','#B45309'];

type DemoMode = 'full' | 'neo' | 'cdk' | 'amazon';

// ─── Story data, taken from the same mock data the dashboards show ────────────

const rep = topPerformer;
const repFirst = rep.name.split(' ')[0];
const car = vehicles.find(v => v.model === 'RAV4' && v.status === 'available') ?? vehicles[0];
const carName = `${car.year} ${car.make} ${car.model} ${car.trim}`;
const money = (n: number) => `$${n.toLocaleString()}`;
const tomorrow = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return localDate(d); })();
const customer = 'Jordan Mitchell';
const dealValue = car.price;
const commission = Math.round(dealValue * 0.03);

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
  { id: 'f8', title: 'Deal Closed 🎉', channel: 'TripAI CRM', icon: 'trophy', duration: 2500,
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

const stepsByMode: Record<DemoMode, DemoStep[]> = { full: fullSteps, neo: neoSteps, cdk: cdkSteps, amazon: amazonSteps };

const modeConfig: Record<DemoMode, { label: string; color: string; icon: string; desc: string; title: string }> = {
  full:   { label: 'Full Journey',   color: '#C0392B', icon: '🚀', title: 'Full Customer Journey Demo',   desc: 'Meta Ad → Inquiry → AI → Phone → Test Drive → Close' },
  neo:    { label: 'NEO CONNECT',    color: '#C0392B', icon: '⚡', title: 'NEO CONNECT Integration Demo', desc: 'TripAI sends lead data TO NEO CRM — integration handoff demo' },
  cdk:    { label: 'CDK Inventory',  color: '#6B4FA0', icon: '🚗', title: 'CDK Vehicle Inventory Demo',   desc: 'Live vehicle lookup from CDK DMS inventory feed' },
  amazon: { label: 'Amazon Connect', color: '#B45309', icon: '📞', title: 'Amazon Connect Automation Demo', desc: 'Automated Call → SMS → Email sequence via Amazon Connect' },
};

interface LiveDemoModalProps { onClose: () => void; }

export const LiveDemoModal: React.FC<LiveDemoModalProps> = ({ onClose }) => {
  const [mode, setMode] = useState<DemoMode>('full');
  const [currentStep, setCurrentStep] = useState(-1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  useEscapeKey(onClose);

  const steps = stepsByMode[mode];

  const start = () => { setCurrentStep(0); setCompletedSteps([]); setRunning(true); setFinished(false); };

  const changeMode = (m: DemoMode) => {
    setMode(m);
    setCurrentStep(-1); setCompletedSteps([]); setRunning(false); setFinished(false);
  };

  useEffect(() => {
    if (!running || currentStep < 0) return;
    const step = steps[currentStep];
    if (!step) return;
    const t = setTimeout(() => {
      setCompletedSteps(p => [...p, currentStep]);
      if (currentStep + 1 < steps.length) setCurrentStep(currentStep + 1);
      else { setRunning(false); setFinished(true); setCurrentStep(-1); }
    }, step.duration);
    return () => clearTimeout(t);
  }, [currentStep, running, steps]);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16,
    }}>
      <div role="dialog" aria-modal="true" aria-labelledby="live-demo-title" style={{
        background: '#FFFFFF',
        border: '1px solid #E8E6E2',
        borderRadius: 12,
        width: '100%', maxWidth: 760,
        maxHeight: '92vh', overflow: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
        animation: 'slide-in-up 0.3s ease',
      }}>
        {/* Header */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid #E8E6E2',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'linear-gradient(90deg, #FDF1EF, #FFFFFF)',
          flexWrap: 'wrap',
          gap: 10,
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#C0392B', animation: 'pulse-orange 1.5s infinite' }} />
              <span style={{ fontSize: 11, fontWeight: 700, color: '#C0392B', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Live Demo</span>
            </div>
            <h2 id="live-demo-title" style={{ fontSize: 18, fontWeight: 700, color: '#1A1A1A' }}>TripAI Integration Demo</h2>
            <p style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{modeConfig[mode].desc}</p>
          </div>
          <button onClick={onClose} aria-label="Close live demo" style={{ background: '#F7F6F4', border: '1px solid #E8E6E2', borderRadius: 7, padding: '7px', color: '#888', cursor: 'pointer', display: 'flex', minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
            <X size={16} />
          </button>
        </div>

        {/* Mode selector */}
        <div style={{ padding: '12px 20px', borderBottom: '1px solid #E8E6E2', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(Object.keys(modeConfig) as DemoMode[]).map(m => (
            <button
              key={m}
              onClick={() => changeMode(m)}
              aria-pressed={mode === m}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '7px 14px',
                borderRadius: 7,
                border: `1px solid ${mode === m ? modeConfig[m].color + '50' : '#E8E6E2'}`,
                background: mode === m ? `${modeConfig[m].color}10` : '#fff',
                color: mode === m ? modeConfig[m].color : '#555',
                fontSize: 12, fontWeight: mode === m ? 700 : 500,
                cursor: 'pointer',
                minHeight: 44,
              }}
            >
              <span>{modeConfig[m].icon}</span>
              {modeConfig[m].label}
            </button>
          ))}
        </div>

        <div style={{ padding: '16px 20px' }}>
          {/* Start screen */}
          {currentStep === -1 && !finished && (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <div style={{ width: 68, height: 68, borderRadius: '50%', background: '#FDF1EF', border: '2px solid #F5C6BE', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 28 }}>
                {modeConfig[mode].icon}
              </div>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: '#1A1A1A', marginBottom: 8 }}>{modeConfig[mode].title}</h3>
              <p style={{ color: '#888', fontSize: 13, maxWidth: 460, margin: '0 auto 24px', lineHeight: 1.6 }}>
                {modeConfig[mode].desc}
              </p>
              {mode === 'neo' && (
                <div style={{ background: '#FDF1EF', border: '1px solid #F5C6BE', borderRadius: 8, padding: '10px 16px', maxWidth: 440, margin: '0 auto 20px', fontSize: 12, color: '#C0392B', textAlign: 'left' }}>
                  <strong>Note:</strong> TripAI sends lead data TO NEO CRM — it does not replace NEO CONNECT. This demo shows the integration handoff between TripAI and NEO.
                </div>
              )}
              {mode === 'cdk' && (
                <div style={{ background: '#F3EEF8', border: '1px solid #D8C9EE', borderRadius: 8, padding: '10px 16px', maxWidth: 440, margin: '0 auto 20px', fontSize: 12, color: '#6B4FA0', textAlign: 'left' }}>
                  <strong>CDK DMS Integration:</strong> Vehicle data is pulled from the CDK inventory feed — no manual entry. All {kpiData.inventoryCount} vehicles sync in real time.
                </div>
              )}
              {mode === 'amazon' && (
                <div style={{ background: '#FEF3C7', border: '1px solid #FCD34D', borderRadius: 8, padding: '10px 16px', maxWidth: 440, margin: '0 auto 20px', fontSize: 12, color: '#B45309', textAlign: 'left' }}>
                  <strong>Amazon Connect:</strong> Watch the full automated callback/text/email sequence — Call initiated, SMS sent, Email sent — all triggered by TripAI AI.
                </div>
              )}
              <button onClick={start} style={{ background: modeConfig[mode].color, color: '#fff', fontWeight: 600, fontSize: 14, padding: '11px 28px', borderRadius: 8, border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8, boxShadow: `0 2px 8px ${modeConfig[mode].color}50`, minHeight: 48 }}>
                <Zap size={16} /> Start Demo
              </button>
            </div>
          )}

          {/* Steps */}
          {(running || finished || currentStep >= 0) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {steps.map((step, i) => {
                const isCompleted = completedSteps.includes(i);
                const isActive = currentStep === i;
                const isPending = !isCompleted && !isActive;
                const color = stepColors[i] ?? '#C0392B';

                return (
                  <div key={step.id} style={{
                    display: 'flex', gap: 12, alignItems: 'flex-start',
                    padding: '12px 14px',
                    borderRadius: 8,
                    background: isActive ? '#FDF1EF' : isCompleted ? '#F7FAF8' : '#FAFAF9',
                    border: `1px solid ${isActive ? '#F5C6BE' : isCompleted ? '#BDE3CB' : '#E8E6E2'}`,
                    transition: 'all 0.3s ease',
                    opacity: isPending && running ? 0.45 : 1,
                  }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: '10px', flexShrink: 0,
                      background: isCompleted ? '#EBF5EE' : isActive ? '#FDF1EF' : '#F7F6F4',
                      border: `1px solid ${isCompleted ? '#BDE3CB' : isActive ? '#F5C6BE' : '#E0DDD8'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: isCompleted ? '#2D8653' : isActive ? '#C0392B' : '#AAAAAA',
                    }}>
                      {isActive
                        ? <Loader size={20} className="animate-spin" />
                        : isCompleted
                        ? <CheckCircle size={20} />
                        : iconMap[step.icon]}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: isActive ? '#C0392B' : isCompleted ? '#2D8653' : '#888' }}>
                          {step.title}
                        </span>
                        <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: `${color}14`, color: color, border: `1px solid ${color}30` }}>
                          {step.channel}
                        </span>
                        {isActive && <span style={{ fontSize: 11, color: '#C0392B', fontWeight: 700 }}>● LIVE</span>}
                      </div>
                      <div style={{ fontSize: 12, color: '#888' }}>{step.description}</div>
                      {isCompleted && (
                        <div style={{ fontSize: 11, color: '#555', background: '#F7FAF8', borderRadius: 6, padding: '7px 10px', marginTop: 6, lineHeight: 1.5, borderLeft: '3px solid #BDE3CB' }}>
                          {step.detail}
                        </div>
                      )}
                    </div>
                    <div style={{ fontSize: 11, color: '#BBBBBB', fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0 }}>
                      {i + 1}/{steps.length}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Finished */}
          {finished && (
            <div style={{ marginTop: 20, background: '#F7FAF8', border: '1px solid #BDE3CB', borderRadius: 10, padding: '20px', textAlign: 'center', animation: 'bounce-in 0.4s ease' }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>
                {mode === 'full' ? '🎉' : mode === 'neo' ? '⚡' : mode === 'cdk' ? '🚗' : '📞'}
              </div>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: '#2D8653', marginBottom: 6 }}>
                {mode === 'full' && `Deal Closed — ${money(dealValue)}`}
                {mode === 'neo' && 'NEO CONNECT Handoff Complete'}
                {mode === 'cdk' && 'CDK Vehicle Reserved'}
                {mode === 'amazon' && 'Appointment Confirmed via Amazon Connect'}
              </h3>
              <p style={{ color: '#888', fontSize: 12, lineHeight: 1.6, maxWidth: 440, margin: '0 auto 16px' }}>
                {mode === 'full' && 'TripAI converted a Meta ad click into a closed deal in under 18 hours.'}
                {mode === 'neo' && 'TripAI sent lead data to NEO CRM seamlessly. Lead assigned, pipeline updated, follow-up task created.'}
                {mode === 'cdk' && 'Vehicle pulled from CDK inventory feed, reserved in real time, and synced across all dashboards.'}
                {mode === 'amazon' && 'Full call, SMS, and email sequence completed via Amazon Connect. Appointment booked automatically.'}
              </p>
              {mode === 'full' && (
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
                  {[{ l: 'Cycle Time', v: '18h', c: '#2D8653' }, { l: 'Deal Value', c: '#C0392B', v: money(dealValue) }, { l: 'Commission', c: '#B45309', v: money(commission) }].map(s => (
                    <div key={s.l} style={{ background: '#fff', border: '1px solid #E8E6E2', borderRadius: 8, padding: '8px 16px', textAlign: 'center' }}>
                      <div style={{ fontSize: 18, fontWeight: 700, color: s.c }}>{s.v}</div>
                      <div style={{ fontSize: 10, color: '#AAAAAA' }}>{s.l}</div>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button onClick={start} style={{ background: '#fff', border: '1px solid #D6D3CD', color: '#555', fontWeight: 600, fontSize: 13, padding: '9px 20px', borderRadius: 7, cursor: 'pointer', minHeight: 44 }}>Run Again</button>
                <button onClick={onClose} style={{ background: '#C0392B', color: '#fff', fontWeight: 600, fontSize: 13, padding: '9px 20px', borderRadius: 7, border: 'none', cursor: 'pointer', minHeight: 44 }}>Back to Dashboard</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
