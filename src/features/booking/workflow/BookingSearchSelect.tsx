'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';

import { DropdownOption, DropdownResults } from '@/src/shared/components/DropdownOptions';
import { RequiredMark } from '@/src/shared/components/RequiredMark';

interface BookingSearchSelectProps<T extends { id: string | number; name: string; address?: string; description?: string }> {
  options: T[];
  selectedId: T['id'] | null;
  onSelect: (id: T['id']) => void;
  label: string;
  placeholder: string;
  searchLabel?: string;
  emptyMessage: string;
  disabled?: boolean;
  resultsPlacement?: 'overlay' | 'inline';
  /** Ghi đè kiểu chữ của nhãn (mặc định đậm 700). */
  labelClassName?: string;
  /** Ô chọn cao cố định, chữ dài bị cắt bằng "…" (rê chuột để xem đủ). */
  fixedHeight?: boolean;
  /** Hiện dấu * đỏ cạnh nhãn. */
  required?: boolean;
  matchesQuery: (option: T, query: string) => boolean;
}

export function BookingSearchSelect<T extends { id: string | number; name: string; address?: string; description?: string }>({
  options, selectedId, onSelect, label, placeholder, searchLabel, emptyMessage, disabled, matchesQuery, resultsPlacement = 'overlay', labelClassName = 'text-sm font-bold', fixedHeight = false, required = false,
}: BookingSearchSelectProps<T>) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const selected = options.find((option) => option.id === selectedId);
  const matches = searchLabel ? options.filter((option) => matchesQuery(option, query)) : options;

  let selectedName = placeholder;
  let selectedDetail: string | undefined;
  if (selected) {
    selectedName = selected.name;
    if (selected.description) {
      selectedDetail = selected.description;
    } else {
      selectedDetail = selected.address;
    }
  }

  let triggerSize = 'py-3';
  let valueClass = 'min-w-0 wrap-anywhere';
  let lineClass = 'block';
  let triggerTitle: string | undefined;
  if (fixedHeight) {
    triggerSize = 'h-15';
    valueClass = 'min-w-0';
    lineClass = 'block truncate';
    if (selectedDetail) {
      triggerTitle = `${selectedName} - ${selectedDetail}`;
    } else if (selected) {
      triggerTitle = selectedName;
    }
  }

  useEffect(() => {
    if (open) searchInput.current?.focus();
  }, [open]);

  function close() {
    trigger.current?.focus();
    setOpen(false);
  }

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.preventDefault();
          close();
        }
      }}
    >
      <span id={`${id}-label`} className={`mb-2 block ${labelClassName}`}>{label}{required && <RequiredMark />}</span>
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-expanded={open}
        aria-controls={open ? `${id}-options` : undefined}
        title={triggerTitle}
        className={`flex w-full items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white transition-colors hover:enabled:border-slate-400 px-4 ${triggerSize} text-left text-sm focus-visible:outline-2 focus-visible:outline-blue-600 disabled:opacity-60`}
        onClick={() => {
          setQuery('');
          setOpen(!open);
        }}
      >
        <span id={`${id}-value`} className={valueClass}>
          <span className={lineClass}>{selectedName}</span>
          {selectedDetail && <span className={`mt-0.5 text-xs text-slate-500 ${lineClass}`}>{selectedDetail}</span>}
        </span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
      </button>
      {open && (
        <DropdownResults id={`${id}-options`} placement={resultsPlacement} maxHeight="none" className={resultsPlacement === 'inline' ? 'mt-2 p-2' : 'p-2'}>
          {searchLabel && <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 size-4 text-slate-400" />
            <input
              ref={searchInput}
              type="search"
              aria-label={searchLabel}
              placeholder={searchLabel}
              className="w-full rounded-lg border border-slate-300 transition-colors hover:enabled:border-slate-400 py-2 pr-3 pl-9 text-base sm:text-sm min-h-11 focus-visible:outline-2 focus-visible:outline-blue-600"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>}
          <ul className={`max-h-[min(16rem,40dvh)] overflow-y-auto overscroll-contain ${searchLabel ? 'mt-2' : ''}`}>
            {matches.map((option) => (
              <li key={option.id}>
                <DropdownOption label={option.name} description={option.description ?? option.address}
                  selected={option.id === selectedId}
                  onClick={() => {
                    if (option.id !== selectedId) onSelect(option.id);
                    close();
                  }} />
              </li>
            ))}
          </ul>
          {!matches.length && <p role="status" className="px-3 py-2 text-sm text-slate-500">{emptyMessage}</p>}
        </DropdownResults>
      )}
    </div>
  );
}
