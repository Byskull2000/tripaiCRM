/** Shared look of the recharts axes and grid: quiet, so only the data stands out. */
export const axis = {
  axisLine: false,
  tickLine: false,
  tick: { fill: 'var(--color-ink-3)', fontSize: 11 },
} as const;

export const grid = { stroke: 'var(--color-line)', vertical: false } as const;

export const cursor = { stroke: 'var(--color-line-strong)', strokeWidth: 1 } as const;
export const barCursor = { fill: 'var(--color-panel)' } as const;
