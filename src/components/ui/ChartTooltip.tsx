interface TooltipEntry { name?: string | number; value?: number | string; color?: string }

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  /** Formats each value; defaults to the raw value. */
  format?: (value: number, name: string) => string;
}

/** Shared recharts tooltip in the app's light style. Pass as `content={<ChartTooltip format={...} />}`. */
export function ChartTooltip({ active, payload, label, format }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#fff', border: '1px solid #E8E6E2', borderRadius: 7, padding: '10px 14px', fontSize: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
      <div style={{ color: '#888', marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, fontWeight: 600 }}>
          {format ? format(Number(p.value), String(p.name ?? '')) : `${p.name}: ${p.value}`}
        </div>
      ))}
    </div>
  );
}
