import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartTooltip } from '../components/charts/ChartTooltip';
import { axis, barCursor, grid } from '../components/charts/chartStyle';
import { RankBars } from '../components/charts/RankBars';
import { Legend, TrendArea } from '../components/charts/TrendArea';
import { Card, CardHeader } from '../components/ui/Card';
import { Segmented } from '../components/ui/Segmented';
import { teamDaily, teamHourly, teamTopApps } from '../data/activtrakData';
import { timeKinds } from './activityKinds';

const hours = (n: number) => `${+n.toFixed(1)}h`;
const pct = (n: number) => `${n}%`;
const hourly = teamHourly();
const hourlySeries = [
  { key: 'active', name: 'Team active', color: 'var(--color-accent)' },
  { key: 'crm', name: 'In CRM or phone', color: 'var(--color-series-2)', fill: false },
];

/** Team-level charts of the Activity screen. */
export function ActivTrakDaily() {
  const [range, setRange] = useState<'7' | '14'>('7');
  const daily = teamDaily(Number(range));
  const [prev, today] = daily.slice(-2);
  const delta = today.score - prev.score;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Daily activity</h2>
          <p className="text-ink-3">{today.score}% productive today, {delta >= 0 ? '+' : '−'}{Math.abs(delta)} points against the day before.</p>
        </div>
        <Segmented label="Range" value={range} onChange={setRange} options={[{ value: '7', label: '7 days' }, { value: '14', label: '14 days' }]} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Time per person" subtitle="Average hours by day" />
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={daily} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barSize={range === '7' ? 22 : 14}>
              <CartesianGrid {...grid} />
              <XAxis dataKey="date" {...axis} tickMargin={8} minTickGap={8} />
              <YAxis {...axis} tickFormatter={hours} width={36} tickCount={5} />
              <Tooltip content={<ChartTooltip format={hours} />} cursor={barCursor} />
              {timeKinds.map(k => (
                <Bar key={k.key} dataKey={k.key} name={k.label} stackId="time" fill={k.color} stroke="#fff" strokeWidth={1.5} radius={k.key === 'idle' ? [4, 4, 0, 0] : 0} animationDuration={700} />
              ))}
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3"><Legend items={timeKinds.map(k => ({ name: k.label, color: k.color }))} /></div>
        </Card>
        <Card>
          <CardHeader title="Productivity score" subtitle="Productive time as a share of tracked time" />
          <TrendArea data={daily} x="date" format={pct} domain={[40, 90]} height={240} series={[{ key: 'score', name: 'Score' }]} />
        </Card>
        <Card>
          <CardHeader title="Today, hour by hour" subtitle="Share of the team" />
          <TrendArea data={hourly} x="hour" format={pct} domain={[0, 100]} height={210} series={hourlySeries} />
          <div className="mt-3"><Legend items={hourlySeries} /></div>
        </Card>
        <Card>
          <CardHeader title="Most used apps today" subtitle="Hours, whole team" />
          <RankBars items={teamTopApps.map(a => ({ label: a.app, hint: a.category === 'Unproductive' ? 'Unproductive' : undefined, value: a.hours, display: `${a.hours}h` }))} />
        </Card>
      </div>
    </div>
  );
}
