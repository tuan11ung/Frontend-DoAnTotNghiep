'use client';

import Link from 'next/link';
import { useRecordStyle } from '../RecordStyleProvider';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { CircleUserRound, HeartPulse, LogOut, Menu, X } from 'lucide-react';

export type WorkspaceNavigationItem<S extends string> = {
  id: S;
  label: string;
  icon: LucideIcon;
  children?: readonly WorkspaceNavigationItem<S>[];
} & ({ href: string; onSelect?: never } | { href?: never; onSelect: (section: S) => void });

export interface WorkspaceNavigationGroup<S extends string> {
  label: string;
  items: readonly WorkspaceNavigationItem<S>[];
}

export interface WorkspaceSidebarProps<S extends string> {
  activeSection: S;
  title: string;
  showBrandHeader?: boolean;
  navigationLabel: string;
  groups: readonly WorkspaceNavigationGroup<S>[];
  context?: { title: string; description?: ReactNode; avatar?: ReactNode };
  account?: ReactNode;
  accountAvatar?: ReactNode;
  roleLabel?: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenMobile: () => void;
  onLogout?: () => void;
}

function SidebarContent<S extends string>({ activeSection, title, showBrandHeader = false, navigationLabel, groups, context, account, accountAvatar, roleLabel, onCloseMobile, onLogout }: WorkspaceSidebarProps<S>) {
  const recordStyle = useRecordStyle();
  const receptionClass = (admin: string, reception: string) => recordStyle ? reception : admin;
  function renderNavigationItem(item: WorkspaceNavigationItem<S>) {
    const Icon = item.icon;
    const isActive = activeSection === item.id;
    const className = `group flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left ${recordStyle ? 'text-sm' : 'mc-button-text'} font-semibold transition-colors ${isActive ? 'bg-white text-[#0b5754] shadow-sm' : receptionClass('text-emerald-50/85 hover:bg-white/8 hover:text-white', 'text-emerald-50/75 hover:bg-white/8 hover:text-white')}`;
    const content = <>
      <Icon aria-hidden="true" className={`h-[18px] w-[18px] shrink-0 ${isActive ? 'text-blue-700' : 'text-emerald-100/65'}`} />
      <span className="flex-1">{item.label}</span>
    </>;
    return item.href !== undefined ? (
      <Link href={item.href} aria-current={isActive ? 'page' : undefined} className={className} onClick={onCloseMobile}>{content}</Link>
    ) : (
      <button type="button" aria-current={isActive ? 'page' : undefined} className={className} onClick={() => { item.onSelect(item.id); onCloseMobile(); }}>{content}</button>
    );
  }

  const closeMobileButton = (
    <button
      aria-label="Đóng menu"
      className="ml-auto shrink-0 rounded-lg p-2 text-emerald-50/80 hover:bg-white/10 lg:hidden"
      onClick={onCloseMobile}
      type="button"
    >
      <X className="h-5 w-5" />
    </button>
  );

  return (
    <div className="flex h-full flex-col bg-[#102d2c] text-white">
      {showBrandHeader && <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
          <HeartPulse aria-hidden="true" className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <p data-mc-sidebar-brand className={receptionClass('truncate mc-card-heading font-extrabold tracking-tight', 'truncate text-base font-extrabold tracking-tight')}>MedConnect</p>
          <p className={receptionClass('truncate mc-caption text-emerald-100/80', 'truncate text-xs text-emerald-100/70')}>{title}</p>
        </div>
        {closeMobileButton}
      </div>}

      {context && <div className="border-b border-white/10 px-4 py-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/7 px-3 py-3 ring-1 ring-white/10">
          {context.avatar != null && <div className={receptionClass("flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-200 mc-body font-extrabold text-emerald-950", "flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-200 text-sm font-extrabold text-emerald-950")}>
            {context.avatar}
          </div>}
          <div className="min-w-0">
            <p data-record-hospital-name className={`${recordStyle ? 'text-sm' : 'mc-body'} font-bold ${context.avatar == null ? 'wrap-anywhere' : 'truncate'}`}>{context.title}</p>
            {context.description != null && <p className={receptionClass('mt-0.5 mc-caption text-emerald-100/75', 'mt-0.5 text-xs text-emerald-100/65')}>{context.description}</p>}
          </div>
          {!showBrandHeader && closeMobileButton}
        </div>
      </div>}

      <nav aria-label={navigationLabel} className="custom-scrollbar-hide flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {groups.map((group) => (
          <div key={group.label}>
            <p data-mc-sidebar-group className={receptionClass('mb-2 px-3 mc-caption font-bold uppercase tracking-wider text-emerald-100/75', 'mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-100/50')}>
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map(item => <div key={item.id}>
                {renderNavigationItem(item)}
                {!!item.children?.length && <ul aria-label={item.label} className="ml-5 mt-1 space-y-1 border-l border-white/15 pl-2">
                  {item.children.map(child => <li key={child.id}>{renderNavigationItem(child)}</li>)}
                </ul>}
              </div>)}
            </div>
          </div>
        ))}
      </nav>

      {(account != null || onLogout) && <div className="border-t border-white/10 p-3">
        {account != null && <div className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
            {accountAvatar ?? <CircleUserRound className="h-5 w-5 text-emerald-100" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className={receptionClass('truncate mc-body font-semibold', 'truncate text-sm font-semibold')}>{account}</p>
            <p className={receptionClass('truncate mc-caption text-emerald-100/70', 'truncate text-xs text-emerald-100/55')}>{roleLabel}</p>
          </div>
        </div>}
        {onLogout && <button className={receptionClass("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 mc-button-text font-semibold text-emerald-50/85 hover:bg-white/8 hover:text-white", "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-emerald-50/70 hover:bg-white/8 hover:text-white")} onClick={onLogout} type="button">
          <LogOut className="h-[18px] w-[18px]" />
          Đăng xuất
        </button>}
      </div>}
    </div>
  );
}

export function WorkspaceSidebar<S extends string>(props: WorkspaceSidebarProps<S>) {
  return (
    <>
      <aside className="fixed inset-y-0 top-[var(--workspace-top-offset,0px)] left-0 z-30 hidden w-[280px] lg:block">
        <SidebarContent {...props} />
      </aside>

      {props.mobileOpen && (
        <div className="fixed inset-0 top-[var(--workspace-top-offset,0px)] z-50 lg:hidden">
          <button aria-label="Đóng menu" className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={props.onCloseMobile} type="button" />
          <aside className="relative h-full w-[min(86vw,310px)] shadow-2xl">
            <SidebarContent {...props} />
          </aside>
        </div>
      )}

      <button
        aria-label={`Mở menu ${props.title}`}
        className="fixed left-4 top-[calc(1rem+var(--workspace-top-offset,0px))] z-40 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-lg lg:hidden"
        onClick={props.onOpenMobile}
        type="button"
      >
        <Menu className="h-5 w-5" />
      </button>
    </>
  );
}
