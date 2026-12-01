'use client';

import { DropdownMenu } from '../DropdownMenu';
import { DropdownOption } from '../DropdownOptions';

export function AdminListFilter<Value extends string>({ label, value, options, onChange, disabled = false, stackedLabel = false, compact = false, allValue, floatingResults = false }: {
  label: string;
  value: Value;
  options: readonly { value: Value; label: string }[];
  onChange: (value: Value) => void;
  disabled?: boolean;
  stackedLabel?: boolean;
  /** Keep context inline only after a concrete filter is selected. */
  compact?: boolean;
  allValue?: Value;
  floatingResults?: boolean;
}) {
  const menu = <DropdownMenu label={label} value={options.find(option => option.value === value)?.label ?? value}
    disabled={disabled} floatingResults={floatingResults} showShadow={false} radioMenu hideTriggerLabel={stackedLabel || (compact && value === (allValue ?? ''))}
    resultsClassName={compact ? "min-w-48 max-w-[calc(100vw-2rem)]" : undefined}
    triggerClassName={stackedLabel ? 'h-11 border-slate-300' : compact ? 'h-11 border-slate-300 hover:border-slate-400 [&>span:nth-last-child(2)]:truncate' : 'border-slate-300'}>
    {close => options.map(option => (
      <DropdownOption key={option.value} label={option.label} selected={option.value === value}
        role="menuitemradio" aria-checked={option.value === value} aria-pressed={undefined} autoFocus={option.value === value}
        onClick={() => {
          close();
          if (option.value !== value) onChange(option.value);
        }} />
    ))}
  </DropdownMenu>;
  return stackedLabel ? <div className={floatingResults ? 'w-full min-w-0' : 'w-full sm:w-44'}>
    <span aria-hidden="true" className="mb-1.5 block mc-form-label font-semibold text-slate-700">{label}</span>
    {menu}
  </div> : menu;
}
