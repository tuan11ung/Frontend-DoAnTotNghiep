'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { DropdownResults } from '@/src/shared/components/DropdownOptions';

export function DropdownMenu({ label, value, icon, disabled, openAbove = false, centered = false, showShadow = true, radioMenu = false, hideTriggerLabel = false, triggerClassName, resultsClassName, triggerId: suppliedTriggerId, describedBy, children }: {
  label: string;
  value: string;
  icon?: ReactNode;
  disabled: boolean;
  openAbove?: boolean;
  centered?: boolean;
  showShadow?: boolean;
  radioMenu?: boolean;
  hideTriggerLabel?: boolean;
  triggerClassName?: string;
  resultsClassName?: string;
  triggerId?: string;
  describedBy?: string;
  children: (close: () => void) => ReactNode;
}) {
  const id = useId();
  const triggerId = suppliedTriggerId ?? id + '-trigger';
  const container = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => {
    document.getElementById(triggerId)?.focus();
    setOpen(false);
  };
  useEffect(() => {
    if (!open) return;
    function dismissOutside(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, [open]);

  return (
    <div ref={container} className={openAbove ? 'relative min-w-0' : 'relative w-full min-w-0 sm:w-auto'}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
      onKeyDown={event => {
        if (open && event.key === 'Escape') {
          event.stopPropagation();
          event.preventDefault();
          close();
          return;
        }
        if (!radioMenu || disabled) return;
        if (!open && event.key === 'ArrowDown') {
          event.preventDefault();
          setOpen(true);
          return;
        }
        if (!open || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]:not(:disabled)'));
        if (!options.length) return;
        event.preventDefault();
        const index = options.findIndex(option => option === document.activeElement);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1
          : event.key === 'ArrowDown' ? (index + 1) % options.length
          : (index < 0 ? options.length - 1 : (index - 1 + options.length) % options.length);
        options[next]?.focus();
      }}>
      <button id={triggerId} aria-describedby={describedBy} aria-controls={open ? id : undefined} aria-expanded={open} aria-haspopup={radioMenu ? 'menu' : undefined} disabled={disabled}
        className={twMerge(
          'flex min-h-11 w-full min-w-0 items-center rounded-lg border border-slate-300 bg-white transition-colors hover:enabled:border-slate-400 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60',
          showShadow && 'shadow-sm',
          centered ? 'gap-1 px-2 text-center text-[13px]' : 'gap-2 px-3 text-left text-sm',
          triggerClassName,
        )}
        onClick={() => setOpen(value => !value)} type="button">
        {icon}
        <span className={icon || hideTriggerLabel ? 'sr-only' : 'shrink-0 text-slate-500'}>{label}:</span>
        <span className={`min-w-0 flex-1 py-2 font-semibold text-slate-800 ${centered ? 'text-center' : '[overflow-wrap:anywhere] sm:max-w-60'}`}>{value}</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-slate-500" />
      </button>
      {open && !disabled && <DropdownResults aria-label={label} role={radioMenu ? 'menu' : undefined} id={id} placement="overlay"
        className={`z-40 ${openAbove ? 'bottom-full top-auto mt-0 mb-1' : ''} ${showShadow ? '' : 'shadow-none'} ${resultsClassName ?? ''}`}>{children(close)}</DropdownResults>}
    </div>
  );
}
