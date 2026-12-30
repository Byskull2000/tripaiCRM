import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from './Button';

interface PaginationProps { page: number; pageSize: number; total: number; onChange: (page: number) => void }

export function Pagination({ page, pageSize, total, onChange }: PaginationProps) {
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-3 text-xs text-ink-3">
      <span className="tabular-nums">{(page - 1) * pageSize + 1}–{Math.min(total, page * pageSize)} of {total}</span>
      <span className="flex items-center gap-2">
        <IconButton icon={ChevronLeft} label="Previous page" bordered disabled={page === 1} onClick={() => onChange(page - 1)} />
        <span className="tabular-nums">Page {page} of {pages}</span>
        <IconButton icon={ChevronRight} label="Next page" bordered disabled={page === pages} onClick={() => onChange(page + 1)} />
      </span>
    </nav>
  );
}
