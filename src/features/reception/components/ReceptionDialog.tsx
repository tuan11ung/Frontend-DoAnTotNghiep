'use client';

import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { Modal } from '@/src/shared/components/Modal';

export function ReceptionDialog({
  title, onClose, children, wide = false, headerBadge, flush = false, open = true, compact = false, onAfterClose,
}: {
  title: string;
  headerBadge?: ReactNode;
  wide?: boolean;
  compact?: boolean;
  flush?: boolean;
  onClose: () => void;
  open?: boolean;
  onAfterClose?: () => void;
  children: ReactNode;
}) {
  return (
    <Modal
      open={open}
      onAfterClose={onAfterClose}
      onClose={onClose}
      aria-label={title}
      panelClassName={`${compact ? 'reception-surface' : ''} max-h-[90svh] text-slate-800 ${wide ? 'max-w-4xl' : 'max-w-[40rem]'}`}
    >
      <header className="flex shrink-0 items-center justify-between gap-4 bg-slate-800 px-5 py-4 text-white">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h2 className="text-lg font-extrabold leading-6">{title}</h2>
          {headerBadge}
        </div>
        <button
          type="button"
          aria-label="Đóng hộp thoại"
          onClick={onClose}
          className="shrink-0 rounded-lg p-2 text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
        >
          <X aria-hidden="true" className="size-5" strokeWidth={3} />
        </button>
      </header>
      <div className={flush ? 'flex min-h-0 flex-1 flex-col' : 'min-h-0 overflow-y-auto overscroll-contain p-5'}>{children}</div>
    </Modal>
  );
}
