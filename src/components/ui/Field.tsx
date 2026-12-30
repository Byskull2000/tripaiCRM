import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/cn';

const control = 'w-full rounded-control bg-white text-sm text-ink ring-1 ring-line-strong ring-inset placeholder:text-ink-3 transition-shadow hover:ring-ink-3/50 focus-visible:-outline-offset-1';

/** Label + control + optional hint, for forms. */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-ink-2">{label}</span>
      {children}
    </label>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(control, 'h-10 px-3 max-md:h-11', className)} />;
}

/** Grows with its text. */
export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn(control, 'field-sizing-content block min-h-20 resize-none px-3 py-2.5', className)} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative block">
      <select {...props} className={cn(control, 'h-10 appearance-none pr-9 pl-3 max-md:h-11', className)}>{children}</select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-3" />
    </span>
  );
}

interface SearchInputProps { value: string; onChange: (value: string) => void; placeholder: string; className?: string }

export function SearchInput({ value, onChange, placeholder, className }: SearchInputProps) {
  return (
    <div className={cn('relative min-w-0', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-3" />
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={cn(control, 'h-9 px-9 max-md:h-11')} />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange('')} className="absolute top-1/2 right-1.5 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-ink-3 hover:bg-sunken hover:text-ink max-md:size-9">
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

interface FilterSelectProps<T extends string> { label: string; icon?: LucideIcon; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }

/** Compact "Label: value" filter. A native select sits on top, so it works with keyboard and phone pickers. */
export function FilterSelect<T extends string>({ label, icon: Icon, value, options, onChange }: FilterSelectProps<T>) {
  return (
    <span className="relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-control bg-white px-3 text-xs shadow-card ring-1 ring-line-strong transition-colors ring-inset focus-within:outline-2 focus-within:outline-accent hover:bg-panel max-md:h-11">
      {Icon && <Icon className="size-3.5 text-ink-3" />}
      <span className="text-ink-3">{label}:</span>
      <span className="font-medium">{options.find(o => o.value === value)?.label}</span>
      <ChevronDown className="size-3.5 text-ink-3" />
      <select aria-label={label} value={value} onChange={e => onChange(e.target.value as T)} className="absolute inset-0 w-full cursor-pointer opacity-0">
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </span>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cn('relative h-5.5 w-9.5 shrink-0 rounded-full transition-colors duration-200 after:absolute after:-inset-3', checked ? 'bg-accent' : 'bg-line-strong')}>
      <span className={cn('absolute top-0.5 left-0.5 size-4.5 rounded-full bg-white shadow-card transition-transform duration-200 ease-soft', checked && 'translate-x-4')} />
    </button>
  );
}
