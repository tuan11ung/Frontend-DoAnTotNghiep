'use client';

import { DropdownMenu } from '../DropdownMenu';
import { DropdownOption } from '../DropdownOptions';

export function AdminListFilter<Value extends string>({ label, value, options, onChange, disabled = false }: {
  label: string;
  value: Value;
  options: readonly { value: Value; label: string }[];
  onChange: (value: Value) => void;
  disabled?: boolean;
}) {
  return <DropdownMenu label={label} value={options.find(option => option.value === value)?.label ?? value}
    disabled={disabled} showShadow={false} radioMenu triggerClassName="border-slate-300">
    {close => options.map(option => (
      <DropdownOption key={option.value} label={option.label} selected={option.value === value}
        role="menuitemradio" aria-checked={option.value === value} aria-pressed={undefined} autoFocus={option.value === value}
        onClick={() => {
          close();
          if (option.value !== value) onChange(option.value);
        }} />
    ))}
  </DropdownMenu>;
}
