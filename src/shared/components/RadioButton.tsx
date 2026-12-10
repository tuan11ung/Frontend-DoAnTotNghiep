'use client';

import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { RequiredMark } from './RequiredMark';
import { FIELD_LABEL, FIELD_TEXT } from '../styles/public-typography';

export interface RadioButtonProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> {
  label: ReactNode;
}

/** Radios sharing a name form one native, keyboard-accessible selection group. */
export function RadioButton({ label, className = '', disabled, ...props }: RadioButtonProps) {
  return (
    <label className={`relative inline-flex min-w-0 ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} ${className}`}>
      <input {...props} className="peer absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 accent-primary" disabled={disabled} type="radio" />
      <span className="flex w-full min-w-0 items-center rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm font-semibold text-slate-700 transition-colors peer-checked:border-primary peer-checked:bg-tint peer-checked:text-primary-pressed peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-pressed peer-enabled:hover:border-primary">
        <span className="min-w-0 break-words">{label}</span>
      </span>
    </label>
  );
}

export interface RadioButtonOption<T extends string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

interface RadioButtonGroupProps<T extends string> {
  label: string;
  options: readonly RadioButtonOption<T>[];
  /** null: chưa chọn mục nào. */
  value: T | null;
  onChange: (value: T) => void;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

/** Nhóm radio dạng nút tròn kèm chữ, có nhãn nhóm hiển thị phía trên. */
export function RadioButtonGroup<T extends string>({ label, options, value, onChange, name, disabled, required, className = '' }: RadioButtonGroupProps<T>) {
  const generatedName = useId();
  let groupName = generatedName;
  if (name) {
    groupName = name;
  }
  return (
    <fieldset className={`min-w-0 ${className}`} disabled={disabled}>
      <legend className={`mb-2 ${FIELD_LABEL}`}>{label}{required === true && <RequiredMark />}</legend>
      <div className="flex min-h-15 flex-wrap items-center gap-x-8 gap-y-2">
        {options.map((option) => (
          <label key={option.value} className={`inline-flex cursor-pointer items-center gap-2 ${FIELD_TEXT}`}>
            <input type="radio" name={groupName} value={option.value} required={required} disabled={option.disabled}
              checked={option.value === value} onChange={() => onChange(option.value)} className="size-4 accent-primary" />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
