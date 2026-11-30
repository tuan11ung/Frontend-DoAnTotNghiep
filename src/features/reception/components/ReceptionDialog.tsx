'use client';

import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { Modal } from '@/src/shared/components/Modal';

export function ReceptionDialog({
  title, onClose, children, wide = false, headerBadge,
}: {
  title: string;
  headerBadge?: ReactNode;
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Modal
      open
      onClose={onClose}
      aria-label={title}
      panelClassName={`max-h-[90svh] text-slate-800 ${wide ? 'max-w-[55rem]' : 'max-w-[40rem]'}`}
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
      <div className="min-h-0 overflow-y-auto overscroll-contain p-5">{children}</div>
    </Modal>
  );
}
