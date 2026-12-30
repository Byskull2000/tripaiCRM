import type { ActivityLevel } from '../data/activityData';
import type { StatusMeta } from '../lib/status';
import { toneColor } from '../lib/tone';

/** Kinds of tracked time, in the order they are stacked. */
export const timeKinds = [
  { key: 'productive', label: 'Productive', color: toneColor.accent },
  { key: 'neutral', label: 'Neutral', color: 'var(--color-accent-mid)' },
  { key: 'unproductive', label: 'Unproductive', color: toneColor.bad },
  { key: 'idle', label: 'Idle', color: toneColor.neutral },
] as const;

export const activityStatus: Record<ActivityLevel, StatusMeta> = {
  productive: { label: 'Productive', tone: 'good' },
  neutral: { label: 'Neutral', tone: 'warn' },
  unproductive: { label: 'Unproductive', tone: 'bad' },
  offline: { label: 'Offline', tone: 'neutral' },
};
