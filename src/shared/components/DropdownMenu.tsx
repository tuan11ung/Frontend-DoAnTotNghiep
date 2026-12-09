'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { DropdownResults } from '@/src/shared/components/DropdownOptions';
import { controlFocus, controlHover } from '@/src/shared/components/control-states';

export function DropdownMenu({ label, value, icon, disabled, openAbove = false, centered = false, showShadow = true, radioMenu = false, hideTriggerLabel = false, triggerClassName, resultsClassName, triggerId: suppliedTriggerId, describedBy, floatingResults = false, children }: {
  label: string;
  value: ReactNode;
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
  /** Render above clipping/scroll containers, retaining the same DOM and keyboard model. */
  floatingResults?: boolean;
  children: (close: () => void) => ReactNode;
}) {
  const id = useId();
  const triggerId = suppliedTriggerId ?? id + '-trigger';
  const container = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => {
    document.getElementById(triggerId)?.focus();
    setOpen(false);
  };
  useLayoutEffect(() => {
    if (!open || disabled || !floatingResults) return;
    const menu = results.current;
    const trigger = document.getElementById(triggerId);
    if (!menu || !trigger) return;
    function position(event?: Event) {
      if (event?.target instanceof Node && menu?.contains(event.target)) return;
      const rect = trigger!.getBoundingClientRect();
      const scale = trigger!.offsetWidth ? rect.width / trigger!.offsetWidth : 1;
      const below = window.innerHeight - rect.bottom - 12;
      const above = rect.top - 12;
      const useAbove = openAbove || (below < 180 * scale && above > below);
      Object.assign(menu!.style, {
        position: 'fixed', margin: '0', right: 'auto',
        width: `${rect.width / scale}px`,
        left: `${Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)) / scale}px`,
        top: useAbove ? 'auto' : `${(rect.bottom + 4) / scale}px`,
        bottom: useAbove ? `${(window.innerHeight - rect.top + 4) / scale}px` : 'auto',
        maxHeight: `${Math.max(40, Math.min(256 * scale, useAbove ? above : below)) / scale}px`,
      });
    }
    position();
    menu.showPopover();
    const selected = menu.querySelector<HTMLElement>('[aria-checked="true"]:not(:disabled)') ?? menu.querySelector<HTMLElement>('button:not(:disabled)');
    selected?.focus({ preventScroll: true });
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, [open, disabled, floatingResults, openAbove, triggerId]);
  useEffect(() => {
    if (!open) return;
    function dismissOutside(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, [open]);

  return (
    <div ref={container} className={floatingResults ? 'relative w-full min-w-0' : openAbove ? 'relative min-w-0' : 'relative w-full min-w-0 sm:w-auto'}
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
      <button id={triggerId} data-mc-dropdown-trigger aria-describedby={describedBy} aria-controls={open ? id : undefined} aria-expanded={open} aria-haspopup={radioMenu ? 'menu' : undefined} disabled={disabled}
        className={twMerge(
          `flex min-h-11 w-full min-w-0 items-center rounded-lg border border-slate-300 bg-white transition-colors ${controlHover} ${controlFocus} disabled:cursor-not-allowed disabled:opacity-60`,
          showShadow && 'shadow-sm',
          centered ? 'gap-1 px-2 text-center text-[13px]' : 'gap-2 px-3 text-left text-sm',
          triggerClassName,
          floatingResults && 'h-11 justify-between gap-2 px-3 text-left text-sm',
        )}
        onClick={() => setOpen(value => !value)} type="button">
        {icon}
        <span className={icon || hideTriggerLabel ? 'sr-only' : 'shrink-0 text-slate-500'}>{label}:</span>
        <span data-mc-dropdown-value className={`min-w-0 flex-1 py-2 font-semibold text-slate-800 ${floatingResults ? 'truncate text-left' : centered ? 'text-center' : '[overflow-wrap:anywhere] sm:max-w-60'}`}>{value}</span>
        <ChevronDown aria-hidden="true" className={`size-4 shrink-0 text-slate-500 transition-transform duration-200 ease-out motion-reduce:transition-none ${open ? 'rotate-180' : 'rotate-0'}`} />
      </button>
      {open && !disabled && <DropdownResults ref={results} popover={floatingResults ? 'manual' : undefined} aria-label={label} role={radioMenu ? 'menu' : undefined} id={id} placement="overlay"
        className={`z-40 ${openAbove ? 'bottom-full top-auto mt-0 mb-1' : ''} ${floatingResults ? 'shadow-lg' : showShadow ? '' : 'shadow-none'} ${resultsClassName ?? ''}`}>{children(close)}</DropdownResults>}
    </div>
  );
}
