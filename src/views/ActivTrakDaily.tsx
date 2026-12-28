import React, { useState } from 'react';
import { BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card } from '../components/ui/Card';
import { teamDaily, teamHourly, teamTopApps } from '../data/activtrakData';

const catColor: Record<string, string> = { CRM: '#C0392B', Communication: '#1D6FA4', Productive: '#2D8653', Unproductive: '#EF4444' };
const tipStyle = { background: '#fff', border: '1px solid #E8E6E2', borderRadius: 7, fontSize: 12 };

export const ActivTrakDaily: React.FC = () => {
  const [range, setRange] = useState<7 | 14>(7);
  const daily = teamDaily(range);
  const hourly = teamHourly();
  const today = daily[daily.length - 1];
  const prev = daily[daily.length - 2];
  const delta = today.score - prev.score;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#1A1A1A' }}>Daily Activity</div>
          <div style={{ fontSize: 12, color: '#888' }}>
            Today: {today.score}% productive ({delta >= 0 ? '+' : ''}{delta} pts vs yesterday) · {today.activePeople} of 45 active
          </div>
        </div>
        <div style={{ display: 'flex', gap: 1, border: '1px solid #D6D3CD', borderRadius: 7, overflow: 'hidden' }}>
          {([7, 14] as const).map(r => (
            <button key={r} onClick={() => setRange(r)} style={{ padding: '7px 14px', minHeight: 36, border: 'none', background: range === r ? '#FDF1EF' : '#fff', color: range === r ? '#C0392B' : '#888', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
              {r} days
            </button>
          ))}
        </div>
      </div>

      <div className="responsive-charts" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1A1A1A', marginBottom: 2 }}>Avg hours per person, by day</div>
          <div style={{ fontSize: 11, color: '#888', marginBottom: 10 }}>Productive, neutral, unproductive and idle time</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0EFED" />
              <XAxis dataKey="date" tick={{ fill: '#888', fontSize: 10 }} axisLine={false} tickLine={false} interval={range === 14 ? 1 : 0} />
              <YAxis tick={{ fill: '#AAAAAA', fontSize: 11 }} axisLine={false} tickLine={false} unit="h" />
              <Tooltip contentStyle={tipStyle} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="productive" stackId="a" fill="#2D8653" name="Productive" />
              <Bar dataKey="neutral" stackId="a" fill="#B45309" name="Neutral" />
              <Bar dataKey="unproductive" stackId="a" fill="#C0392B" name="Unproductive" />
              <Bar dataKey="idle" stackId="a" fill="#D6D3CD" name="Idle" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1A1A1A', marginBottom: 2 }}>Team productivity score trend</div>
          <div style={{ fontSize: 11, color: '#888', marginBottom: 10 }}>Productive time as a share of tracked time</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0EFED" />
              <XAxis dataKey="date" tick={{ fill: '#888', fontSize: 10 }} axisLine={false} tickLine={false} interval={range === 14 ? 1 : 0} />
              <YAxis domain={[40, 90]} tick={{ fill: '#AAAAAA', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip contentStyle={tipStyle} />
              <Line type="monotone" dataKey="score" stroke="#C0392B" strokeWidth={2} dot={{ r: 3 }} name="Score %" />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="responsive-charts" style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 16 }}>
        <Card>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1A1A1A', marginBottom: 2 }}>Today, hour by hour</div>
          <div style={{ fontSize: 11, color: '#888', marginBottom: 10 }}>Share of the team active, and share working in CRM or phone</div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={hourly}>
              <defs>
                <linearGradient id="atActive" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1D6FA4" stopOpacity={0.25} /><stop offset="95%" stopColor="#1D6FA4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0EFED" />
              <XAxis dataKey="hour" tick={{ fill: '#888', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#AAAAAA', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip contentStyle={tipStyle} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="active" stroke="#1D6FA4" fill="url(#atActive)" name="Team active %" />
              <Area type="monotone" dataKey="crm" stroke="#C0392B" fill="none" strokeWidth={2} name="In CRM / phone %" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1A1A1A', marginBottom: 10 }}>Top team apps today (hours)</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {teamTopApps.map(a => (
              <div key={a.app}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 3 }}>
                  <span style={{ color: '#555' }}>{a.app}</span>
                  <span style={{ fontWeight: 700, color: '#1A1A1A' }}>{a.hours}h</span>
                </div>
                <div style={{ height: 5, background: '#F0EFED', borderRadius: 3 }}>
                  <div style={{ height: '100%', width: `${(a.hours / 118) * 100}%`, background: catColor[a.category], borderRadius: 3 }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
