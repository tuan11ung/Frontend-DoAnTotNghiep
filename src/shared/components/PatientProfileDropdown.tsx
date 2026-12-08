'use client';

import { useEffect, useId, useRef, useState, type FC, type KeyboardEvent } from 'react';
import { ChevronDown } from 'lucide-react';
import { DropdownOption, DropdownResults } from './DropdownOptions';

export interface PatientProfileChoice {
  id: string;
  name: string;
  relationship: string;
}

interface PatientProfileDropdownProps {
  label?: string;
  disabled?: boolean;
  /** Ô chọn cao cố định, tên dài bị cắt bằng "…". */
  fixedHeight?: boolean;
  options: PatientProfileChoice[];
  currentTarget?: PatientProfileChoice;
  onSelectTarget: (target: PatientProfileChoice) => void;
}

export const PatientProfileDropdown: FC<PatientProfileDropdownProps> = ({
  label = 'Chọn hồ sơ',
  disabled = false,
  fixedHeight = false,
  options,
  currentTarget,
  onSelectTarget,
}) => {
  const id = useId();
  const labelId = `${id}-label`;
  const valueId = `${id}-value`;
  const listId = `${id}-options`;
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const selectedIndex = options.findIndex((option) =>
    option.id === currentTarget?.id,
  );
  const selected = options[selectedIndex] ?? currentTarget;
  const active = Math.min(activeIndex, options.length - 1);
  const activeId = `${listId}-${active}`;

  let triggerSize = 'min-h-11 py-2.5';
  let triggerTitle: string | undefined;
  if (fixedHeight) {
    triggerSize = 'h-15';
    if (selected) {
      triggerTitle = `${selected.name} - ${selected.relationship}`;
    }
  }

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
  }, [activeId, open]);

  function showOptions() {
    if (disabled || !options.length) return;
    setActiveIndex(Math.max(0, selectedIndex));
    setOpen(true);
  }

  function choose(index: number) {
    if (index !== selectedIndex) onSelectTarget(options[index]);
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        if (!open) showOptions();
        else {
          const direction = event.key === 'ArrowDown' ? 1 : -1;
          setActiveIndex(Math.max(0, Math.min(options.length - 1, active + direction)));
        }
        break;
      }
      case 'Home':
      case 'End':
        if (!open) break;
        event.preventDefault();
        setActiveIndex(event.key === 'Home' ? 0 : options.length - 1);
        break;
      case 'Enter':
      case ' ':
        if (!open) break;
        event.preventDefault();
        choose(active);
        break;
      case 'Escape':
        if (!open) break;
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        break;
    }
  }

  return (
    <div className="relative w-full" ref={rootRef}>
      <span id={labelId} className="sr-only">{label}</span>
        <button
          type="button"
          disabled={disabled || !options.length}
          role="combobox"
          aria-labelledby={`${labelId} ${valueId}`}
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open ? activeId : undefined}
          onBlur={() => setOpen(false)}
          onClick={() => {
            if (open) setOpen(false);
            else showOptions();
          }}
          onKeyDown={onKeyDown}
          title={triggerTitle}
          className={`flex ${triggerSize} w-full cursor-pointer items-center justify-between gap-3 rounded-xl border bg-white pr-4 pl-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60 ${open ? 'border-slate-400' : 'border-slate-200 hover:border-slate-400'}`}
        >
          <span id={valueId} className="min-w-0">
            {selected ? <TargetText target={selected} truncate={fixedHeight} /> : <span className="text-sm text-slate-500">Chọn người khám</span>}
          </span>
          <ChevronDown aria-hidden="true" className={`size-4 shrink-0 text-slate-500 ${open ? 'rotate-180' : ''}`} />
        </button>

        {open && (
          <DropdownResults
            id={listId} role="listbox" aria-labelledby={labelId}
            placement="overlay" maxHeight="min(18rem, 50dvh)"
          >
            {options.map((option, index) => (
              <DropdownOption
                key={option.id}
                id={`${listId}-${index}`} role="option" tabIndex={-1}
                selected={index === selectedIndex} active={active === index}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(index)}
                label={option.name}
                description={<span className="text-xs text-slate-600">{option.relationship}</span>}
              />
            ))}
          </DropdownResults>
        )}
    </div>
  );
};

function TargetText({ target, truncate }: { target: PatientProfileChoice; truncate: boolean }) {
  let wrapperClass = 'block min-w-0 wrap-anywhere';
  let lineClass = 'block';
  if (truncate) {
    wrapperClass = 'block min-w-0';
    lineClass = 'block truncate';
  }
  return (
    <span className={wrapperClass}>
      <span className={`${lineClass} text-sm font-semibold text-slate-900`}>{target.name}</span>
      <span className={`${lineClass} text-xs text-slate-600`}>
        {target.relationship}
      </span>
    </span>
  );
}
