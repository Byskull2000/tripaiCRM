import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Card } from './Card';

/** Widths of the table itself, not of the window: 768, 896 and 1024 px. */
const showFrom = {
  md: 'hidden @3xl:table-cell',
  lg: 'hidden @4xl:table-cell',
  xl: 'hidden @5xl:table-cell',
};

export interface Column<T> {
  header: string;
  cell: (row: T, index: number) => ReactNode;
  align?: 'right';
  /** Secondary column: it only shows when the table is at least this wide. The row's detail has the rest. */
  from?: keyof typeof showFrom;
  /** The cell has its own buttons: clicks there do not open the row. */
  actions?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  /** Compact row for phones. Without it the table scrolls sideways. */
  mobileRow?: (row: T) => ReactNode;
  /** Renders without its own card, to sit inside another one. */
  bare?: boolean;
}

export function DataTable<T>({ columns, rows, rowKey, onRowClick, mobileRow, bare }: DataTableProps<T>) {
  /** The last column that is always there closes the table when the secondary ones are hidden. */
  const edge = columns.findLastIndex(c => !c.from);
  const cellClass = (c: Column<T>, k: number) =>
    cn('px-3 whitespace-nowrap first:pl-5 last:pr-5', k === edge && 'pr-5', c.from && showFrom[c.from], c.align === 'right' ? 'text-right' : 'text-left');

  const content = (
    <>
      {mobileRow && (
        <ul className="divide-y divide-line md:hidden">
          {rows.map(row => (
            <li key={rowKey(row)}>
              {onRowClick
                ? <button type="button" onClick={() => onRowClick(row)} className="block w-full px-4 py-3 text-left focus-visible:-outline-offset-2 active:bg-panel">{mobileRow(row)}</button>
                : <div className="px-4 py-3">{mobileRow(row)}</div>}
            </li>
          ))}
        </ul>
      )}
      <div className={cn('@container overflow-x-auto', mobileRow && 'max-md:hidden')}>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-line">
              {columns.map((c, k) => (
                <th key={c.header} scope="col" className={cn('h-10 text-xs font-medium text-ink-3', cellClass(c, k))}>
                  {c.actions ? <span className="sr-only">{c.header}</span> : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={rowKey(row)} onClick={onRowClick && (() => onRowClick(row))}
                className={cn('group border-b border-line transition-colors last:border-0', onRowClick && 'cursor-pointer hover:bg-panel')}>
                {columns.map((c, k) => (
                  <td key={c.header} onClick={c.actions ? e => e.stopPropagation() : undefined}
                    className={cn('py-2.5 text-ink-2', c.align === 'right' && 'tabular-nums', cellClass(c, k))}>
                    {/* A real button in the first cell opens the row from the keyboard; its click bubbles to the row. */}
                    {k === 0 && onRowClick ? <button type="button" className="text-left">{c.cell(row, i)}</button> : c.cell(row, i)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
  return bare ? content : <Card flush className="overflow-hidden">{content}</Card>;
}
