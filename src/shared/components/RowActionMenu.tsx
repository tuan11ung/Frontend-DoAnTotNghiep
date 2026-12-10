'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Ellipsis } from 'lucide-react';

/** Một thao tác trong menu "...". `onSelect` nhận nút "..." để trang gọi trả focus về đúng chỗ sau khi đóng hộp thoại. */
export type RowAction = {
  label: string;
  onSelect: (trigger: HTMLButtonElement) => void;
  /** true: chữ đỏ, dùng cho thao tác xóa. */
  danger?: boolean;
};

/** Nút "..." ở cuối mỗi dòng; bấm vào sổ ra danh sách thao tác (Sửa, Xóa...). */
export function RowActionMenu({ ariaLabel, actions, disabled = false, menuWidthClass = 'w-36', inset = false }: { ariaLabel: string; actions: RowAction[]; disabled?: boolean; menuWidthClass?: string; /** true: cách mép menu 4px và bo góc từng dòng, để nền hover không chạm viền. */ inset?: boolean }) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  // Đóng menu khi bấm ra ngoài hoặc nhấn Escape.
  useEffect(() => {
    if (!open) {
      return;
    }
    function closeOnOutsidePointer(event: PointerEvent) {
      const clickedInside = container.current !== null && container.current.contains(event.target as Node);
      if (!clickedInside) {
        setOpen(false);
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        if (trigger.current) {
          trigger.current.focus();
        }
      }
    }
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  function choose(action: RowAction) {
    setOpen(false);
    if (trigger.current) {
      action.onSelect(trigger.current);
    }
  }

  return <div ref={container} className="relative shrink-0">
    <button ref={trigger} type="button" disabled={disabled} aria-label={ariaLabel} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined}
      className="grid size-9 cursor-pointer place-items-center rounded-lg text-ink-muted transition-colors hover:bg-tint hover:text-ink focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
      onClick={() => setOpen(current => !current)}>
      <Ellipsis aria-hidden="true" className="size-4" />
    </button>
    {open && <div id={menuId} role="menu" className={`absolute right-0 z-20 mt-1 ${menuWidthClass} rounded-lg border border-slate-200 bg-white ${inset ? 'p-1' : 'py-1'} shadow-md`}>
      {actions.map(action => <button key={action.label} type="button" role="menuitem"
        className={`w-full cursor-pointer px-3 py-2 text-left text-sm font-semibold transition-colors ${inset ? 'rounded-md ' : ''}hover:bg-tint focus-visible:bg-tint focus-visible:outline-none ${action.danger ? 'text-rose-700 hover:bg-rose-50 focus-visible:bg-rose-50' : 'text-ink'}`}
        onClick={() => choose(action)}>{action.label}</button>)}
    </div>}
  </div>;
}
