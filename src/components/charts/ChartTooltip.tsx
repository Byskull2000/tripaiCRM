interface TooltipEntry { name?: string | number; value?: number | string; color?: string }

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  format?: (value: number) => string;
}

/** Tooltip of every chart. Pass as `content={<ChartTooltip format={...} />}`. */
export function ChartTooltip({ active, payload, label, format }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-32 rounded-xl border border-line bg-white px-3 py-2.5 text-xs shadow-raised">
      <div className="mb-1 text-ink-3">{label}</div>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2 py-0.5">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          <span className="text-ink-2">{p.name}</span>
          <span className="ml-auto pl-3 font-medium tabular-nums">{format ? format(Number(p.value)) : p.value}</span>
        </div>
      ))}
    </div>
  );
}
