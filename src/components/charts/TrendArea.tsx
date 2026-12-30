import { useId } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartTooltip } from './ChartTooltip';
import { axis, cursor, grid } from './chartStyle';

export interface TrendSeries { key: string; name: string; color?: string; fill?: boolean }

interface TrendAreaProps<T> {
  data: T[];
  x: string;
  series: TrendSeries[];
  format: (n: number) => string;
  domain?: [number, number];
  height?: number;
}

/** Change over time: one or two lines with a soft fill. */
export function TrendArea<T extends object>({ data, x, series, format, domain, height = 220 }: TrendAreaProps<T>) {
  const id = useId();
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <defs>
          {series.map(s => (
            <linearGradient key={s.key} id={`${id}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color ?? 'var(--color-accent)'} stopOpacity={0.16} />
              <stop offset="100%" stopColor={s.color ?? 'var(--color-accent)'} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid {...grid} />
        <XAxis dataKey={x} {...axis} tickMargin={8} minTickGap={16} />
        <YAxis {...axis} domain={domain} tickFormatter={format} width={48} tickCount={5} />
        <Tooltip content={<ChartTooltip format={format} />} cursor={cursor} />
        {series.map(s => (
          <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color ?? 'var(--color-accent)'} strokeWidth={2} strokeLinecap="round"
            fill={s.fill === false ? 'none' : `url(#${id}-${s.key})`} activeDot={{ r: 4.5, stroke: '#fff', strokeWidth: 2 }} animationDuration={900} />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Legend for charts with two or more series. */
export function Legend({ items }: { items: { name: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2">
      {items.map(i => (
        <li key={i.name} className="flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: i.color }} />{i.name}
        </li>
      ))}
    </ul>
  );
}
