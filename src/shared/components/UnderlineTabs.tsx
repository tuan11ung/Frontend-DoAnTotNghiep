'use client';

import Link from 'next/link';
import type { ComponentType } from 'react';

export interface UnderlineTabItem<T extends string = string> {
  id: T;
  label: string;
  /** Có href: render Link (điều hướng URL). Không có: render button gọi onSelect. */
  href?: string;
  count?: number;
  icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }>;
}

/** Tab gạch chân dùng chung cho các màn bệnh nhân (mẫu: Hóa đơn & lịch sử thanh toán). */
export function UnderlineTabs<T extends string>({ items, current, onSelect, ariaLabel, className = '' }: {
  items: UnderlineTabItem<T>[];
  current: T;
  onSelect?: (id: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  return <nav aria-label={ariaLabel} className={`-mb-px flex min-w-0 gap-6 overflow-x-auto overflow-y-hidden ${className}`}>
    {items.map(item => {
      const active = item.id === current;
      const Icon = item.icon;
      const tabClass = `inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-b-2 pt-1 pb-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600 ${active ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`;
      const content = <>
        {Icon && <Icon aria-hidden="true" className="size-3.5 shrink-0" />}
        {item.label}
        {item.count !== undefined && <span className={`rounded-full px-1.5 text-[11px] leading-5 font-semibold tabular-nums ${active ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>{item.count}</span>}
      </>;
      if (item.href) {
        return <Link key={item.id} href={item.href} scroll={false} aria-current={active ? 'page' : undefined} className={tabClass}>{content}</Link>;
      }
      return <button key={item.id} type="button" aria-pressed={active} className={tabClass}
        onClick={() => { if (onSelect) onSelect(item.id); }}>{content}</button>;
    })}
  </nav>;
}
