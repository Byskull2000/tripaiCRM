import { useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence } from 'motion/react';
import { SlidersHorizontal } from 'lucide-react';
import { useMediaQuery } from '../../lib/useMediaQuery';
import { Button, IconButton } from './Button';
import { Modal } from './Overlay';

interface FiltersProps {
  /** How many are set to something other than "All". */
  active: number;
  onClear: () => void;
  /** What the list shows with these filters, such as "32 leads". */
  results: string;
  className?: string;
  /** The `FilterSelect`s. */
  children: ReactNode;
}

/** Filters of a list: in the row on a computer, behind one button on a phone. */
export function Filters({ active, onClear, results, className, children }: FiltersProps) {
  const phone = useMediaQuery('(max-width: 767px)');
  const [open, setOpen] = useState(false);
  if (!phone) return <>{children}</>;

  const close = () => setOpen(false);
  return (
    <>
      <IconButton icon={SlidersHorizontal} bordered label={active ? `Filters, ${active} on` : 'Filters'} onClick={() => setOpen(true)} className={className}>
        {active > 0 && <span className="absolute -top-1.5 -right-1.5 min-w-4.5 rounded-full bg-accent px-1 text-2xs font-medium text-white">{active}</span>}
      </IconButton>
      <AnimatePresence>
        {open && (
          <Modal title="Filters" onClose={close} footer={
            <>
              <Button onClick={onClear} disabled={!active}>Clear</Button>
              <Button variant="primary" onClick={close}>Show {results}</Button>
            </>
          }>
            <div className="flex flex-col gap-3 [&>button]:w-full">{children}</div>
          </Modal>
        )}
      </AnimatePresence>
    </>
  );
}
