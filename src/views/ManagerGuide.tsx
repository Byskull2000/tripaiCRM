import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import {
  CheckSquare, Square, LayoutDashboard, Users, Car, Megaphone,
  MessageSquare, Target, Calendar, Bot, Zap, Smartphone,
  Phone, Mail, BookOpen, ChevronDown, ChevronRight, Shield,
} from 'lucide-react';

const sections = [
  {
    id: 'executive',
    icon: <LayoutDashboard size={16} />,
    color: '#C0392B',
    title: 'Executive Dashboard',
    summary: 'Your home base. At a glance: revenue MTD, vehicles sold, active leads, and top performers.',
    tips: [
      'Check the Manager View banner first — it shows team size, active leads, and today\'s appointments.',
      'The "Waiting for you" counter (top row) shows ads needing your approval.',
      'Monthly Revenue chart shows how the team tracks vs. prior months.',
      'Top Performers table updates live as salespeople log deals.',
    ],
  },
  {
    id: 'team',
    icon: <Users size={16} />,
    color: '#2D8653',
    title: 'Salesperson & Team Performance',
    summary: 'View each salesperson\'s activity, pipeline, and rankings. Hold the team accountable.',
    tips: [
      'Sort by Sales MTD to see who\'s behind and needs coaching.',
      'Check conversion rate — a low rate with many leads means follow-up is the problem.',
      'Team Performance shows the full leaderboard across all 45 salespeople.',
    ],
  },
  {
    id: 'leads',
    icon: <Target size={16} />,
    color: '#E8503A',
    title: 'Leads & Follow-ups',
    summary: 'Monitor all 128 active leads. Reassign stale leads, check response times, escalate hot ones.',
    tips: [
      'Sort by "Score" — leads above 80 are hot and need same-day contact.',
      'Red "new" status with no contact means a salesperson hasn\'t reached out yet.',
      'You can reassign leads to higher performers directly from this view.',
    ],
  },
  {
    id: 'appointments',
    icon: <Calendar size={16} />,
    color: '#1D6FA4',
    title: 'Appointments',
    summary: '24 appointments scheduled. Track test drives, deliveries, and consultations.',
    tips: [
      'Check this every morning to confirm today\'s appointments are staffed.',
      '"Pending" status means the customer hasn\'t confirmed — have your team call to confirm.',
      'Test drives that convert same-day close at 68% — prioritize preparation.',
    ],
  },
  {
    id: 'inventory',
    icon: <Car size={16} />,
    color: '#1D6FA4',
    title: 'Vehicle Inventory',
    summary: '354 vehicles in CDK feed. Monitor days-on-lot, pricing, and availability.',
    tips: [
      'Vehicles over 60 days on lot should trigger a price review.',
      'Filter by "Available" to see what\'s ready to show customers today.',
      'CDK DMS integration keeps inventory live — no manual updates needed.',
    ],
  },
  {
    id: 'marketing',
    icon: <Megaphone size={16} />,
    color: '#B45309',
    title: 'Marketing Center',
    summary: 'All ad campaigns across Meta, Google, Amazon, and Instagram. Approve, pause, and monitor spend.',
    tips: [
      'The Facebook Ads section shows your most important lead source — check CPL daily.',
      'Campaigns spending >90% of budget (shown in red) need a decision: replenish or pause.',
      'NEO CONNECT retargeting campaigns typically have the lowest cost per lead.',
    ],
  },
  {
    id: 'inbox',
    icon: <MessageSquare size={16} />,
    color: '#6B4FA0',
    title: 'Customer Inbox',
    summary: 'All inbound messages from SMS, email, WhatsApp, and Amazon Connect.',
    tips: [
      '4 unread messages need attention — check daily.',
      'Amazon Connect messages include AI call summaries.',
      'If a message is more than 2 hours old with no reply, escalate to the assigned salesperson.',
    ],
  },
  {
    id: 'ai',
    icon: <Bot size={16} />,
    color: '#6B4FA0',
    title: 'AI Sales Assistant',
    summary: 'TripAI\'s AI answers questions about inventory, leads, and performance.',
    tips: [
      'Ask: "Which leads haven\'t been contacted in 3 days?"',
      'Ask: "What\'s the best deal we can offer on the RAV4 this week?"',
      'The AI is connected to your live data — answers update in real time.',
    ],
  },
  {
    id: 'integrations',
    icon: <Zap size={16} />,
    color: '#B45309',
    title: 'Integration Center',
    summary: 'All connected systems: NEO CONNECT CRM, CDK DMS, Amazon Connect, Cox MMR, MarketCheck, ACV, and more.',
    tips: [
      'NEO CONNECT is the core — if it shows "Syncing" or "Disconnected", call support immediately.',
      'CDK DMS feeds your 354-vehicle inventory — a sync error means inventory won\'t update.',
      'Cox MMR and MarketCheck give you real-time market pricing for trade-ins and competitive intel.',
    ],
  },
];

const dailyTasks = [
  { id: 1, task: 'Check Executive Dashboard — review overnight leads and revenue', priority: 'high' },
  { id: 2, task: 'Review "Waiting for you" ads — approve or reject in Marketing Center', priority: 'high' },
  { id: 3, task: 'Check today\'s appointments in Appointments view — confirm all staffed', priority: 'high' },
  { id: 4, task: 'Scan Leads & Follow-ups — flag any leads with score >80 not yet contacted', priority: 'high' },
  { id: 5, task: 'Check Customer Inbox — ensure no messages older than 2 hours without reply', priority: 'medium' },
  { id: 6, task: 'Review Team Performance — check if any salesperson is significantly behind', priority: 'medium' },
  { id: 7, task: 'Check Facebook Ads CPL in Marketing Center — alert if >$150', priority: 'medium' },
  { id: 8, task: 'Review Integration Center — confirm NEO CONNECT and CDK are connected', priority: 'low' },
];

const mobileTips = [
  'The app works fully on your phone — bookmark it on your home screen for quick access.',
  'Use the bottom navigation bar to jump between the most important views.',
  'Pinch to zoom charts if you need more detail on mobile.',
  'The Live Demo button shows the full TripAI customer journey — great for sharing with the president.',
  'All data refreshes automatically — pull down on any page to force a sync.',
];

export const ManagerGuide: React.FC = () => {
  const [checkedTasks, setCheckedTasks] = useState<number[]>([]);
  const [expandedSection, setExpandedSection] = useState<string | null>('executive');

  const toggleTask = (id: number) => {
    setCheckedTasks(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const priorityColor: Record<string, string> = {
    high: '#C0392B',
    medium: '#B45309',
    low: '#2D8653',
  };
  const priorityBg: Record<string, string> = {
    high: '#FDF1EF',
    medium: '#FEF3C7',
    low: '#EBF5EE',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 900, margin: '0 auto' }}>

      {/* Welcome Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1A1A2E, #16213E)',
        borderRadius: 12,
        padding: '28px 24px',
        color: '#fff',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16, flexWrap: 'wrap' }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: '#C0392B',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 20, color: '#fff', flexShrink: 0,
          }}>JG</div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.2 }}>Welcome, Jose Gonzalez</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>
              Day-to-Day Manager · MEI Group · Reports to President
            </div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={16} color="#C0392B" />
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Manager Access</span>
          </div>
        </div>
        <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.8)', lineHeight: 1.7, maxWidth: 680 }}>
          This guide is your quick reference for the TripAI Automotive Sales Intelligence dashboard.
          You have full visibility across all 45 salespeople, 354 vehicles, 128 active leads, and all integrated systems.
          Use this page whenever you need a refresher on what any section does and what to look for.
        </p>
        <div style={{ display: 'flex', gap: 16, marginTop: 16, flexWrap: 'wrap' }}>
          {[
            { label: '45 Salespeople', color: '#2D8653' },
            { label: '354 Vehicles', color: '#1D6FA4' },
            { label: '128 Active Leads', color: '#E8503A' },
            { label: '11 Integrations', color: '#B45309' },
          ].map(s => (
            <div key={s.label} style={{
              background: 'rgba(255,255,255,0.08)',
              border: `1px solid ${s.color}50`,
              borderRadius: 8,
              padding: '6px 14px',
              fontSize: 12,
              fontWeight: 600,
              color: s.color,
            }}>
              {s.label}
            </div>
          ))}
        </div>
      </div>

      {/* Daily Checklist */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: '#FDF1EF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={18} color="#C0392B" />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#1A1A1A' }}>Daily Manager Checklist</div>
            <div style={{ fontSize: 12, color: '#888' }}>
              {checkedTasks.length}/{dailyTasks.length} tasks complete
            </div>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <div style={{ height: 6, width: 120, background: '#F0EFED', borderRadius: 3 }}>
              <div style={{
                height: '100%',
                width: `${(checkedTasks.length / dailyTasks.length) * 100}%`,
                background: '#C0392B',
                borderRadius: 3,
                transition: 'width 0.3s ease',
              }} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {dailyTasks.map(task => {
            const checked = checkedTasks.includes(task.id);
            return (
              <div
                key={task.id}
                onClick={() => toggleTask(task.id)}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 8,
                  background: checked ? '#F7FAF8' : '#FAFAF9',
                  border: `1px solid ${checked ? '#BDE3CB' : '#E8E6E2'}`,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                  minHeight: 48,
                }}
              >
                <div style={{ color: checked ? '#2D8653' : '#BBBBBB', flexShrink: 0, marginTop: 1 }}>
                  {checked ? <CheckSquare size={18} /> : <Square size={18} />}
                </div>
                <div style={{ flex: 1 }}>
                  <span style={{
                    fontSize: 13,
                    color: checked ? '#888' : '#1A1A1A',
                    textDecoration: checked ? 'line-through' : 'none',
                  }}>
                    {task.task}
                  </span>
                </div>
                <span style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 20,
                  background: priorityBg[task.priority],
                  color: priorityColor[task.priority],
                  flexShrink: 0,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}>
                  {task.priority}
                </span>
              </div>
            );
          })}
        </div>

        {checkedTasks.length === dailyTasks.length && (
          <div style={{ marginTop: 14, background: '#F7FAF8', border: '1px solid #BDE3CB', borderRadius: 8, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 20 }}>🎉</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#2D8653' }}>All daily tasks complete — great work, Jose!</span>
          </div>
        )}
      </Card>

      {/* Dashboard Section Reference */}
      <Card>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#1A1A1A', marginBottom: 4 }}>Dashboard Section Reference</div>
        <div style={{ fontSize: 12, color: '#888', marginBottom: 16 }}>Tap any section to expand tips and what to look for.</div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {sections.map(section => {
            const expanded = expandedSection === section.id;
            return (
              <div key={section.id} style={{
                border: '1px solid #E8E6E2',
                borderRadius: 8,
                overflow: 'hidden',
                transition: 'border-color 0.15s',
                borderColor: expanded ? '#D6D3CD' : '#E8E6E2',
              }}>
                <button
                  onClick={() => setExpandedSection(expanded ? null : section.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '14px 16px',
                    background: expanded ? '#FAFAF9' : '#fff',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    minHeight: 56,
                  }}
                >
                  <div style={{
                    width: 32, height: 32, borderRadius: 7,
                    background: `${section.color}14`,
                    border: `1px solid ${section.color}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: section.color,
                    flexShrink: 0,
                  }}>
                    {section.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1A1A1A' }}>{section.title}</div>
                    <div style={{ fontSize: 12, color: '#888', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{section.summary}</div>
                  </div>
                  <div style={{ color: '#BBBBBB', flexShrink: 0 }}>
                    {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </div>
                </button>

                {expanded && (
                  <div style={{ padding: '0 16px 16px 60px', background: '#FAFAF9' }}>
                    <div style={{ fontSize: 12, color: '#555', marginBottom: 10, lineHeight: 1.6 }}>{section.summary}</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {section.tips.map((tip, i) => (
                        <div key={i} style={{ display: 'flex', gap: 8, fontSize: 12, color: '#555', alignItems: 'flex-start' }}>
                          <span style={{ color: section.color, fontWeight: 700, flexShrink: 0 }}>→</span>
                          <span style={{ lineHeight: 1.5 }}>{tip}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Mobile Tips */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: '#EBF4FB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Smartphone size={18} color="#1D6FA4" />
          </div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#1A1A1A' }}>Mobile Tips</div>
        </div>
        <p style={{ fontSize: 13, color: '#555', marginBottom: 14, lineHeight: 1.6 }}>
          Since you're always on mobile, here's how to get the most out of TripAI on your phone:
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {mobileTips.map((tip, i) => (
            <div key={i} style={{
              display: 'flex', gap: 10, padding: '10px 12px',
              background: '#F7F8FC', border: '1px solid #E8EBF4',
              borderRadius: 7, fontSize: 13, color: '#555',
              alignItems: 'flex-start',
            }}>
              <span style={{ background: '#1D6FA4', color: '#fff', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                {i + 1}
              </span>
              <span style={{ lineHeight: 1.5 }}>{tip}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Support Contact */}
      <Card style={{ borderLeft: '4px solid #C0392B' }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#1A1A1A', marginBottom: 14 }}>Support & Contact</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
          {[
            { icon: <Phone size={16} />, label: 'TripAI Support', value: '+1 (800) TRIPAI-1', desc: 'Available 24/7', color: '#2D8653' },
            { icon: <Mail size={16} />, label: 'Email Support', value: 'support@tripai.com', desc: 'Response within 2 hours', color: '#1D6FA4' },
            { icon: <Shield size={16} />, label: 'President / Leadership', value: 'MEI Group HQ', desc: 'Escalate critical issues', color: '#C0392B' },
            { icon: <Zap size={16} />, label: 'NEO CONNECT Support', value: 'neo@meigroup.com', desc: 'CRM issues and sync errors', color: '#B45309' },
          ].map(contact => (
            <div key={contact.label} style={{
              display: 'flex', gap: 12, padding: '12px 14px',
              background: '#FAFAF9', border: '1px solid #E8E6E2',
              borderRadius: 8, alignItems: 'flex-start',
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 8,
                background: `${contact.color}14`,
                border: `1px solid ${contact.color}30`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: contact.color, flexShrink: 0,
              }}>
                {contact.icon}
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#888', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{contact.label}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1A1A1A', marginTop: 2 }}>{contact.value}</div>
                <div style={{ fontSize: 11, color: '#AAAAAA', marginTop: 2 }}>{contact.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>

    </div>
  );
};
