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

/** Nền mà thanh tab đang nằm trên: 'dark' = dải header navy của trang, 'light' = trong card trắng. */
export type UnderlineTabTone = 'dark' | 'light';

// Giống một Map<UnderlineTabTone, TabStyle> hằng số trong Java.
const toneStyles = {
  dark: {
    active: 'border-white text-white focus-visible:outline-white',
    idle: 'border-transparent text-white/80 hover:border-white/50 hover:text-white focus-visible:outline-white',
    activeCount: 'bg-white text-navy',
    idleCount: 'bg-white/20 text-white',
  },
  light: {
    active: 'border-primary text-primary focus-visible:outline-primary',
    idle: 'border-transparent text-ink-muted hover:border-tint-border hover:text-ink focus-visible:outline-primary',
    activeCount: 'bg-primary text-white',
    idleCount: 'bg-slate-100 text-ink-muted',
  },
} as const;

// rounded-none!: globals.css bo góc mọi <button>, làm vạch chân bị cong hai đầu nếu không ghi đè.
const tabBase = 'inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-none! border-b-4 pt-1 pb-3 text-base font-bold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2';

/** Tab gạch chân dùng chung cho các màn bệnh nhân. */
export function UnderlineTabs<T extends string>({ items, current, onSelect, ariaLabel, tone = 'light', className = '' }: {
  items: UnderlineTabItem<T>[];
  current: T;
  onSelect?: (id: T) => void;
  ariaLabel: string;
  tone?: UnderlineTabTone;
  className?: string;
}) {
  const styles = toneStyles[tone];

  return <nav aria-label={ariaLabel} className={`flex min-w-0 gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden overflow-y-hidden sm:gap-9 ${className}`}>
    {items.map(item => {
      const active = item.id === current;
      const Icon = item.icon;
      let tabClass = `${tabBase} ${styles.idle}`;
      let countClass: string = styles.idleCount;
      if (active) {
        tabClass = `${tabBase} ${styles.active}`;
        countClass = styles.activeCount;
      }

      // `Icon && <...>`: chỉ vẽ icon khi tab có icon.
      const content = <>
        {Icon && <Icon aria-hidden="true" className="size-5 shrink-0" />}
        {item.label}
        {item.count !== undefined && <span className={`min-w-6 rounded-full px-1.5 text-center text-xs leading-6 font-bold tabular-nums ${countClass}`}>{item.count}</span>}
      </>;

      if (item.href) {
        return <Link key={item.id} href={item.href} scroll={false} aria-current={active ? 'page' : undefined} className={tabClass}>{content}</Link>;
      }
      return <button key={item.id} type="button" aria-pressed={active} className={tabClass}
        onClick={() => { if (onSelect) onSelect(item.id); }}>{content}</button>;
    })}
  </nav>;
}
