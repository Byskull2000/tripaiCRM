import { cn } from '../../lib/cn';
import { toneColor, toneFill } from '../../lib/tone';
import type { Tone } from '../../lib/tone';

/** Thin progress bar; `value` goes from 0 to 100. Give it a `tone` only when the level means something. */
export function Meter({ value, tone, className }: { value: number; tone?: Tone; className?: string }) {
  return (
    <span className={cn('block h-1.5 overflow-hidden rounded-full bg-sunken', className)}>
      <span className={cn('block h-full origin-left animate-grow-x rounded-full transition-[width] duration-500 ease-soft', tone ? toneFill[tone] : 'bg-data')} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </span>
  );
}

const scoreTone = (score: number): Tone => (score >= 80 ? 'good' : score >= 60 ? 'warn' : 'bad');

/** Bar + number, for table cells. */
export function ScoreBar({ score }: { score: number }) {
  return (
    <span className="flex items-center gap-2">
      <Meter value={score} tone={scoreTone(score)} className="w-10" />
      <span className="font-medium tabular-nums">{score}</span>
    </span>
  );
}

/** Large score for detail panels. */
export function ScoreRing({ score, tone = scoreTone(score) }: { score: number; tone?: Tone }) {
  const r = 24, length = 2 * Math.PI * r;
  return (
    <span role="img" aria-label={`Score ${score} of 100`} className="relative inline-flex size-15 shrink-0 items-center justify-center">
      <svg viewBox="0 0 60 60" className="absolute inset-0 -rotate-90">
        <circle cx="30" cy="30" r={r} fill="none" strokeWidth="5" stroke="var(--color-sunken)" />
        <circle cx="30" cy="30" r={r} fill="none" strokeWidth="5" strokeLinecap="round" stroke={toneColor[tone]} strokeDasharray={`${(score / 100) * length} ${length}`} />
      </svg>
      <span className="text-lg font-semibold text-ink">{score}</span>
    </span>
  );
}
