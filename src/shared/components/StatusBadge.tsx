'use client';
import { useRecordStyle } from './RecordStyleProvider';
import type { ReactNode } from 'react';

/** Presentation only: features keep ownership of status labels and their domain mappings. */
export const statusBadgeTones = {
  success: 'bg-emerald-50 text-emerald-700',
  info: 'bg-blue-50 text-blue-700',
  warning: 'bg-amber-50 text-amber-800',
  danger: 'bg-red-50 text-red-800',
  neutral: 'bg-slate-100 text-slate-600',
  checkedIn: 'bg-violet-50 text-violet-800',
  activeCare: 'bg-teal-50 text-teal-700',
} as const;

export type StatusBadgeTone = keyof typeof statusBadgeTones;

export function StatusBadge({ children, tone, className = '', wrap = false }: {
  children: ReactNode;
  tone?: StatusBadgeTone;
  className?: string;
  wrap?: boolean;
}) {
  const recordStyle = useRecordStyle();
  return (
    <span data-mc-status-badge data-status-badge className={`inline-flex min-h-[26px] max-w-full items-center gap-1.5 ${recordStyle ? 'rounded-lg border border-current/20' : 'rounded-full'} px-2.5 py-1 text-xs font-semibold leading-4 ${wrap ? 'whitespace-normal' : 'whitespace-nowrap'} ${tone ? statusBadgeTones[tone] : ''} ${className}`}>
      {children}
    </span>
  );
}
