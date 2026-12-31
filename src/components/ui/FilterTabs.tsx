import { createElement } from 'react';
import { useMediaQuery } from '../../lib/useMediaQuery';
import { Segmented } from './Segmented';
import type { SegmentedOption } from './Segmented';
import { Select } from './Select';

interface FilterTabsProps<T extends string> {
  /** Describes the group to screen readers. */
  label: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** On phones, the number of results, shown next to the chosen option. */
  shown?: number;
  /** Applied to the select of the phone. */
  className?: string;
}

/**
 * A filter with many options: tabs on a computer, a select on a phone, where the tabs do not fit
 * in a row. Use `Segmented` for the sections of a screen.
 */
export function FilterTabs<T extends string>({ shown, className, ...props }: FilterTabsProps<T>) {
  const phone = useMediaQuery('(max-width: 767px)');
  if (!phone) return <Segmented {...props} />;

  const { label, options, value, onChange } = props;
  const chosen = options.find(o => o.value === value);
  return (
    <Select compact label={label} value={value} options={options} onChange={onChange} className={className}
      display={shown === undefined ? undefined : (
        <span className="flex items-center gap-1.5">
          {chosen?.icon && createElement(chosen.icon, { className: 'size-3.5 shrink-0' })}
          {chosen?.label}
          <span className="text-ink-3 tabular-nums">· {shown}</span>
        </span>
      )} />
  );
}
