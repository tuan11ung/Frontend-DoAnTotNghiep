'use client';

import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { useRecordStyle } from '../RecordStyleProvider';
import { createPortal } from 'react-dom';

export function AdminTableAction({ label, tooltip, icon, tone = 'default', size = 'row', disabled, ...props }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> & {
  label: string;
  tooltip?: string;
  icon: ReactNode;
  tone?: 'default' | 'primary' | 'danger';
  /** `toolbar`: nút vuông cùng hàng với ô tìm kiếm và nút lọc (record-ui giữ chiều cao 40px); mặc định `row` cho cột thao tác. */
  size?: 'row' | 'toolbar';
}) {
  const recordStyle = useRecordStyle();
  const id = useId();
  const anchor = useRef<HTMLSpanElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [position, setPosition] = useState<{ top: number; left: number; above: boolean } | null>(null);
  useEffect(() => () => { if (hideTimer.current) clearTimeout(hideTimer.current); }, []);
  function cancelHide() { if (hideTimer.current) clearTimeout(hideTimer.current); }
  function hide() { cancelHide(); hideTimer.current = setTimeout(() => setPosition(null), 120); }
  useEffect(() => {
    if (!position) return;
    const close = () => setPosition(null);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => { window.removeEventListener('scroll', close, true); window.removeEventListener('resize', close); };
  }, [position]);
  function show() {
    cancelHide();
    const rect = anchor.current?.getBoundingClientRect();
    if (rect) setPosition({ top: rect.top >= 80 ? rect.top - 8 : rect.bottom + 8, above: rect.top >= 80, left: Math.max(136, Math.min(window.innerWidth - 136, rect.left + rect.width / 2)) });
  }
  return <span ref={anchor} data-row-action className="relative inline-flex rounded-lg align-middle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed"
    tabIndex={disabled ? 0 : undefined} aria-label={disabled ? label : undefined} aria-describedby={disabled && position ? id : undefined}
    onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={() => setPosition(null)}
    onKeyDown={event => { if (event.key === 'Escape' && position) { event.stopPropagation(); setPosition(null); } }}>
    <button data-record-icon-action {...props} type={props.type ?? 'button'} disabled={disabled} aria-label={label} aria-describedby={position ? id : undefined}
      className={`inline-flex ${size === 'toolbar' ? 'size-11 min-h-10! border border-slate-300 bg-white' : 'size-9'} shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 [&_svg]:size-5 ${tone === 'primary' ? 'bg-primary text-white hover:enabled:bg-primary-pressed' : tone === 'danger' ? 'text-rose-700 hover:enabled:bg-rose-50' : 'text-slate-600 hover:enabled:bg-slate-100 hover:enabled:text-primary-pressed'}`}>
      <span aria-hidden="true">{icon}</span>
    </button>
    {position && createPortal(<span id={id} role="tooltip" onMouseEnter={cancelHide} onMouseLeave={hide} onClick={event => event.stopPropagation()}
      className={`${recordStyle ? 'record-ui' : ''} fixed z-[100] w-max max-w-[min(16rem,calc(100vw-1rem))] -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-2 text-left text-xs leading-4 font-medium text-white shadow-sm`}
      style={{ top: position.top, left: position.left, transform: position.above ? 'translateY(-100%)' : undefined }}>{tooltip ?? label}</span>, document.body)}
  </span>;
}
