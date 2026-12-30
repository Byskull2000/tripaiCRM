import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/cn';

const variants = {
  primary: 'bg-accent text-white hover:bg-accent-ink shadow-card',
  secondary: 'bg-white text-ink ring-1 ring-inset ring-line-strong hover:bg-panel shadow-card',
  soft: 'bg-accent-soft text-accent-ink hover:bg-accent-line/70',
  ghost: 'text-ink-2 hover:bg-sunken hover:text-ink',
  danger: 'bg-bad-soft text-bad-ink hover:bg-bad/15',
};

const sizes = {
  sm: 'h-8 px-2.5 text-xs gap-1.5 max-md:h-10 max-md:px-3',
  md: 'h-9 px-3.5 text-sm gap-2 max-md:h-11',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  icon?: LucideIcon;
  loading?: boolean;
  children: ReactNode;
}

/** `primary` is the one main action of a screen; everything else is `secondary` or `ghost`. */
export function Button({ variant = 'secondary', size = 'md', icon: Icon, loading, className, children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-control font-medium whitespace-nowrap',
        'transition-[background-color,color,transform] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45',
        variants[variant], sizes[size], className,
      )}
    >
      {loading ? <LoaderCircle className="size-3.5 animate-spin" /> : Icon && <Icon className="size-3.5" strokeWidth={2} />}
      {children}
    </button>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  /** Read by screen readers and shown on hover. */
  label: string;
  bordered?: boolean;
  spinning?: boolean;
}

export function IconButton({ icon: Icon, label, bordered, spinning, className, children, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={cn(
        'relative inline-flex size-9 shrink-0 items-center justify-center rounded-control text-ink-2 max-md:size-11',
        'transition-[background-color,color,transform] duration-150 hover:text-ink active:scale-95 disabled:pointer-events-none disabled:opacity-40',
        bordered ? 'bg-white shadow-card ring-1 ring-line-strong ring-inset hover:bg-panel' : 'hover:bg-sunken',
        className,
      )}
    >
      <Icon className={cn('size-4', spinning && 'animate-spin')} />
      {children}
    </button>
  );
}
