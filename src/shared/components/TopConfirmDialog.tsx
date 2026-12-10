'use client';

import { Info } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

interface TopConfirmDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmText?: string;
  cancelText?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirmation docked to the top edge. It leaves the page visible, unlike a centred modal. */
export function TopConfirmDialog({
  open, title, description, confirmText = 'Xác nhận', cancelText = 'Hủy', busy = false, onConfirm, onCancel,
}: TopConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <style>{`@keyframes top-confirm-in { from { opacity: 0; transform: translateY(-0.75rem); } to { opacity: 1; transform: translateY(0); } }`}</style>
      <div role="alertdialog" aria-modal="false" aria-labelledby="top-confirm-title" aria-describedby="top-confirm-desc"
        className="pointer-events-auto w-full max-w-[440px] rounded-xl border border-slate-200 bg-white p-5 shadow-xl motion-safe:animate-[top-confirm-in_150ms_ease-out]">
        <div className="flex items-center gap-3">
          <div aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-tint text-primary">
            <Info className="size-5" />
          </div>
          <h2 id="top-confirm-title" className="font-extrabold text-slate-950 mc-panel-title">{title}</h2>
        </div>
        <p id="top-confirm-desc" className="mt-1.5 pl-12 mc-page-description text-slate-600">{description}</p>
        <div className="mt-5 flex items-center justify-end gap-2.5 pl-12">
          <button ref={cancelRef} type="button" disabled={busy} onClick={onCancel}
            className="min-w-[84px] h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:enabled:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed disabled:cursor-not-allowed disabled:opacity-50">
            {cancelText}
          </button>
          <button type="button" disabled={busy} onClick={onConfirm}
            className="min-w-[96px] h-10 rounded-lg bg-primary px-4 text-sm font-bold text-white shadow-sm hover:enabled:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? 'Đang xử lý…' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
