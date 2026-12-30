import { useState } from 'react';
import type { ReactNode } from 'react';
import * as Primitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../lib/cn';

interface SelectProps<T extends string> {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  /** Read by screen readers when no visible label wraps the control. */
  label?: string;
  /** Shown in the trigger before the chosen value. */
  prefix?: ReactNode;
  /** Small and only as wide as its text, for filter bars. */
  compact?: boolean;
}

/** The shadcn/ui select (Radix), painted with the tokens of this app. */
export function Select<T extends string>({ value, options, onChange, label, prefix, compact }: SelectProps<T>) {
  // Inside a <dialog> the list must be rendered in the dialog, or it would sit behind it.
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);

  return (
    <Primitive.Root value={value} onValueChange={v => onChange(v as T)}>
      <Primitive.Trigger
        ref={node => setDialog(node?.closest('dialog') ?? null)}
        aria-label={label}
        className={cn(
          'inline-flex items-center justify-between gap-1.5 rounded-control bg-white px-3 text-ink max-md:h-11',
          'ring-1 ring-line-strong transition-colors ring-inset hover:bg-panel',
          compact ? 'h-9 shrink-0 text-xs font-medium shadow-card' : 'h-10 w-full text-sm',
        )}
      >
        <span className="flex min-w-0 items-center gap-1.5 truncate">{prefix}<Primitive.Value /></span>
        <Primitive.Icon><ChevronDown className="size-3.5 text-ink-3" /></Primitive.Icon>
      </Primitive.Trigger>
      <Primitive.Portal container={dialog ?? undefined}>
        <Primitive.Content position="popper" sideOffset={4}
          className="z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) animate-rise overflow-hidden rounded-control bg-white text-sm text-ink shadow-raised ring-1 ring-line-strong">
          <Primitive.Viewport className="p-1">
            {options.map(o => (
              <Primitive.Item key={o.value} value={o.value}
                className="relative flex cursor-pointer items-center rounded-md py-1.5 pr-8 pl-2.5 outline-none select-none data-highlighted:bg-sunken max-md:py-2.5">
                <Primitive.ItemText>{o.label}</Primitive.ItemText>
                <Primitive.ItemIndicator className="absolute right-2.5"><Check className="size-3.5 text-accent" /></Primitive.ItemIndicator>
              </Primitive.Item>
            ))}
          </Primitive.Viewport>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
