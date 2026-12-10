'use client';

import { Children, isValidElement, useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { DropdownMenu } from './DropdownMenu';
import { DropdownOption } from './DropdownOptions';

type Props = Omit<ComponentPropsWithoutRef<'select'>, 'multiple' | 'size'> & {
  label: string;
  /** Bật khi nằm trong modal/vùng cuộn để danh sách không bị cắt. */
  floatingResults?: boolean;
};

function textContent(children: ReactNode): string {
  return Children.toArray(children).map(child => isValidElement<{ children?: ReactNode }>(child)
    ? textContent(child.props.children) : String(child)).join('');
}

/** Shared dropdown presentation with native form values, change events and validation. */
export function FormSelect({ label, children, value, defaultValue, disabled, className, onChange, onInvalid, id: suppliedId, floatingResults = false, ...props }: Props) {
  const id = useId();
  const native = useRef<HTMLSelectElement>(null);
  const container = useRef<HTMLSpanElement>(null);
  const options = Children.toArray(children).filter(isValidElement<{ value?: string | number; disabled?: boolean; hidden?: boolean; children?: ReactNode }>);
  const initialValue = String(defaultValue ?? options[0]?.props.value ?? '');
  const [localValue, setLocalValue] = useState(initialValue);
  const [invalid, setInvalid] = useState(false);
  const selectedValue = String(value ?? localValue);
  const selected = options.find(option => String(option.props.value ?? textContent(option.props.children)) === selectedValue);
  useEffect(() => {
    const form = native.current?.form;
    function reset() { setLocalValue(initialValue); setInvalid(false); }
    form?.addEventListener('reset', reset);
    return () => form?.removeEventListener('reset', reset);
  }, [initialValue]);

  return <span ref={container} className="relative block min-w-0">
    <select {...props} ref={native} value={selectedValue} disabled={disabled} tabIndex={-1} aria-hidden="true" className="sr-only"
      onChange={event => { setLocalValue(event.target.value); setInvalid(false); onChange?.(event); }}
      onInvalid={event => { event.preventDefault(); setInvalid(true); container.current?.querySelector('button')?.focus(); onInvalid?.(event); }}>
      {children}
    </select>
    <DropdownMenu label={label} triggerId={suppliedId} describedBy={[props['aria-describedby'], invalid ? id : undefined].filter(Boolean).join(' ') || undefined} value={selected ? textContent(selected.props.children) : label} disabled={Boolean(disabled)}
      hideTriggerLabel radioMenu showShadow={false} floatingResults={floatingResults} triggerClassName={`[&_[data-mc-dropdown-value]]:max-w-none ${className ?? ''} ${invalid ? 'border-red-500' : ''}`}>
      {close => options.filter(option => !option.props.hidden).map((option, index) => {
        const optionValue = String(option.props.value ?? textContent(option.props.children));
        return <DropdownOption key={optionValue + ':' + index} label={option.props.children} disabled={option.props.disabled}
          role="menuitemradio" aria-checked={selectedValue === optionValue} aria-pressed={undefined} selected={selectedValue === optionValue}
          autoFocus={selectedValue === optionValue} onClick={() => {
            close();
            if (!native.current || selectedValue === optionValue) return;
            native.current.value = optionValue;
            native.current.dispatchEvent(new Event('change', { bubbles: true }));
          }} />;
      })}
    </DropdownMenu>
    {invalid && <span data-mc-field-error id={id} role="alert" className="mt-1 block text-xs font-medium text-red-700">Vui lòng chọn {label.toLocaleLowerCase('vi')}.</span>}
  </span>;
}
