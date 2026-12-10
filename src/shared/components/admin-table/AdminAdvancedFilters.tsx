'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Filter, X } from 'lucide-react';

/** Non-modal filter panel shared by workspace lists; native popover avoids table clipping. */
export function AdminAdvancedFilters({ children, activeCount = 0, disabled = false, onReset }: {
  children: ReactNode;
  activeCount?: number;
  disabled?: boolean;
  onReset: () => void;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  function position() {
    const anchor = trigger.current?.getBoundingClientRect();
    if (!anchor || !panel.current) return;
    // Popovers inherit the list's CSS zoom; viewport coordinates must use that scale.
    const scale = trigger.current?.offsetWidth ? anchor.width / trigger.current.offsetWidth : 1;
    const width = Math.min(400 * scale, window.innerWidth - 32);
    const below = window.innerHeight - anchor.bottom >= 320;
    Object.assign(panel.current.style, {
      width: `${width / scale}px`,
      left: `${Math.max(16, Math.min(anchor.right - width, window.innerWidth - width - 16)) / scale}px`,
      top: below ? `${(anchor.bottom + 8) / scale}px` : 'auto',
      bottom: below ? 'auto' : `${(window.innerHeight - anchor.top + 8) / scale}px`,
      maxHeight: `${Math.max(160, below ? window.innerHeight - anchor.bottom - 24 : anchor.top - 24) / scale}px`,
    });
  }

  useEffect(() => {
    if (!open) return;
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, [open]);

  function close() {
    panel.current?.hidePopover();
    trigger.current?.focus();
  }

  return <>
    <button ref={trigger} type="button" disabled={disabled} popoverTarget={id} onClick={position}
      aria-label={activeCount ? `Bộ lọc nâng cao, ${activeCount} bộ lọc đang chọn` : 'Bộ lọc nâng cao'}
      title="Bộ lọc nâng cao" aria-haspopup="dialog" aria-expanded={open} aria-controls={id}
      className={`relative inline-flex size-11 shrink-0 items-center justify-center rounded-lg border transition-colors hover:enabled:border-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed disabled:opacity-50 ${open || activeCount ? 'border-tint-border bg-tint text-primary' : 'border-slate-300 bg-white text-slate-600'}`}>
      <Filter aria-hidden="true" className="size-5" />
      {activeCount > 0 && <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-primary text-xs leading-4 font-semibold text-white">{activeCount}</span>}
    </button>
    <div ref={panel} id={id} popover="auto" role="dialog" aria-labelledby={id + '-title'}
      onToggle={() => {
        const visible = panel.current?.matches(':popover-open') ?? false;
        setOpen(visible);
        if (visible) {
          position();
          panel.current?.querySelector<HTMLElement>('input:not([type="hidden"]), [aria-haspopup="menu"]')?.focus();
        }
      }}
      className="medconnect-admin-scope fixed inset-auto m-0 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-5 text-slate-900 shadow-xl">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id={id + '-title'} className="mc-card-heading font-bold text-slate-900">Bộ lọc nâng cao</h2>
        <button type="button" aria-label="Đóng bộ lọc" onClick={close} className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary-pressed"><X aria-hidden="true" className="size-4" /></button>
      </div>
      <div className="space-y-4 [&>div]:w-full [&>div]:sm:w-full">{children}</div>
      <footer className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="mc-caption text-slate-600">Tự động áp dụng khi thay đổi.</p>
        <button type="button" disabled={disabled} onClick={onReset} className="min-h-10 rounded-lg border border-slate-300 px-3 mc-button-text font-semibold text-slate-700 hover:enabled:border-slate-400 hover:enabled:bg-slate-50 focus-visible:outline-2 focus-visible:outline-primary-pressed disabled:opacity-50">Đặt lại</button>
      </footer>
    </div>
  </>;
}
