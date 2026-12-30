import { CarFront } from 'lucide-react';
import type { AdPreview } from '../data/marketing';
import { Badge } from './ui/Badge';

/** An ad the way customers see it. */
export function AdPreviewCard({ ad }: { ad: AdPreview }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line">
      <div className="flex h-32 shrink-0 items-center justify-center bg-panel"><CarFront className="size-11 text-line-strong" strokeWidth={1.2} /></div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-medium">{ad.vehicle}</h3>
          <Badge tone={ad.live ? 'good' : 'warn'} dot>{ad.live ? 'Live' : 'In review'}</Badge>
        </div>
        <div className="mt-1 text-lg font-semibold">{ad.price}</div>
        <p className="mt-1 mb-3 text-xs text-ink-3">{ad.features}</p>
        {/* Part of the ad picture, not a control. */}
        <div aria-hidden className="mt-auto rounded-control bg-sunken py-2 text-center text-xs font-medium">{ad.cta}</div>
      </div>
    </article>
  );
}
