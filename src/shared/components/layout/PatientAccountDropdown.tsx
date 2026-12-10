'use client';

import { AccountName } from '@/src/shared/components/layout/AccountName';
import { AccountMenuTrigger } from '@/src/shared/components/layout/AccountMenuTrigger';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, CircleUserRound, ClipboardList, LoaderCircle, LogOut, ShieldCheck, Wallet } from 'lucide-react';
import { useAccountIdentity } from '@/src/features/auth/hooks/use-account-identity';

const accountLinks = [
  { href: '/patient/profile', label: 'Hồ sơ cá nhân', Icon: CircleUserRound },
  { href: '/patient/history-access', label: 'Quyền truy cập bệnh sử', Icon: ShieldCheck },
  { href: '/patient/appointments', label: 'Xem lịch khám', Icon: CalendarDays },
  { href: '/patient/results', label: 'Lịch sử khám', Icon: ClipboardList },
  { href: '/patient/payments', label: 'Thanh toán & hóa đơn', Icon: Wallet },
];

export function PatientAccountDropdown({ isLoggingOut, onLogout }: {
  isLoggingOut: boolean;
  onLogout: () => void;
}) {
  const pathname = usePathname();
  const { fullName } = useAccountIdentity();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onOutside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <AccountMenuTrigger buttonRef={triggerRef} name={fullName || 'Người dùng'} ariaLabel="Tài khoản bệnh nhân" open={open} controlsId="patient-account-links" onClick={() => setOpen((value) => !value)} />
      {open && <nav id="patient-account-links" aria-label="Menu tài khoản" className="absolute top-full right-0 z-[70] mt-2 w-64 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10">
        <div className="mb-1 border-b border-slate-100 px-3 py-2.5"><p className="text-base font-bold text-navy"><AccountName /></p><p className="mt-0.5 text-sm font-medium text-ink-muted">Bệnh nhân</p></div>
        {accountLinks.map(({ href, label, Icon }) => {
          const active = pathname.startsWith(href);
          return <Link key={href} href={href} aria-current={active ? 'page' : undefined} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${active ? 'bg-tint text-navy' : 'text-navy hover:bg-slate-50 hover:text-navy'}`}><Icon className="size-4 text-navy" aria-hidden="true" />{label}</Link>;
        })}
        <div className="mt-1 border-t border-slate-100 pt-1"><button type="button" disabled={isLoggingOut} onClick={() => { setOpen(false); onLogout(); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-600 disabled:opacity-50">{isLoggingOut ? <LoaderCircle className="size-4 animate-spin" /> : <LogOut className="size-4" />}{isLoggingOut ? 'Đang thoát…' : 'Thoát'}</button></div>
      </nav>}
    </div>
  );
}
