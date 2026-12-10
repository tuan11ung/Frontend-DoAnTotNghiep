'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, CalendarDays, ListOrdered, Microscope, ShieldCheck, Users, type LucideIcon } from 'lucide-react';
import { ClinicLogoutButton } from '@/src/features/auth/components/ClinicLogoutButton';
import { AccountMenuTrigger } from './AccountMenuTrigger';
import { useAccountIdentity } from '@/src/features/auth/hooks/use-account-identity';
import { getAccountNavigationLinks, isClinicalNavigationActive, type ClinicalNavigationIcon } from '@/src/features/auth/utils/clinical-navigation';

export const clinicalNavigationIcons = {
  queue: ListOrdered, schedule: CalendarDays, technician: Microscope, system: ShieldCheck, facility: Building2, reception: Users,
} satisfies Record<ClinicalNavigationIcon, typeof ListOrdered>;

/** external: mở trong tab mới (ví dụ bảng gọi số công khai). */
type AccountLink = { href: string; label: string; Icon: LucideIcon; active?: boolean; external?: boolean };
export type ClinicalAccountLink = AccountLink;

export function ClinicalAccountMenu({ previewName, additionalLinks = [] }: {
  previewName?: string;
  additionalLinks?: AccountLink[];
} = {}) {
  if (previewName) return <AccountMenu name={previewName} label="Chế độ demo" links={additionalLinks} />;
  return <SignedInAccountMenu additionalLinks={additionalLinks} />;
}

function SignedInAccountMenu({ additionalLinks }: { additionalLinks: AccountLink[] }) {
  const pathname = usePathname();
  const { roles, fullName, departmentType } = useAccountIdentity();
  const links = getAccountNavigationLinks(roles, departmentType).map(({ href, label, icon }) => ({
    href, label, Icon: clinicalNavigationIcons[icon], active: isClinicalNavigationActive(pathname, href),
  }));
  const hasDoctor = roles.includes('DOCTOR');
  const hasTechnician = roles.includes('PARACLINICAL_TECHNICIAN');
  const label = roles.includes('SUPER_ADMIN') ? 'Quản trị hệ thống' : roles.includes('HOSPITAL_ADMIN') ? 'Quản trị cơ sở' : hasDoctor && hasTechnician ? 'Nhân viên y tế' : hasDoctor ? 'Bác sĩ' : hasTechnician ? 'Kỹ thuật viên cận lâm sàng' : roles.includes('RECEPTIONIST') ? 'Lễ tân' : 'Nhân viên y tế';
  return <AccountMenu name={fullName} label={label} links={[...links, ...additionalLinks]} showLogout />;
}

function AccountMenu({ name, label, links, showLogout = false }: {
  name: string;
  label: string;
  links: AccountLink[];
  showLogout?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    function onOutside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') { setOpen(false); triggerRef.current?.focus(); }
    }
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [open]);

  return <div ref={rootRef} className="relative shrink-0" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <AccountMenuTrigger buttonRef={triggerRef} name={name || label} ariaLabel={name ? `Mở menu của ${name}` : label} title={name || undefined} open={open} controlsId={open ? menuId : undefined} onClick={() => setOpen(value => !value)} />
    {open && <nav data-mc-account-menu id={menuId} aria-label={label} className="absolute top-full right-0 z-[70] mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10">
      <div className="mb-1 border-b border-slate-100 px-3 py-3"><p data-mc-account-title data-account-name className="break-words text-xs font-bold text-navy">{name || 'Người dùng'}</p><p data-mc-account-role className="mt-1 text-[10px] text-navy/70">{label}</p></div>
      {links.map(({ href, label: linkLabel, Icon, active, external }) => {
        return <Link key={href} href={href} aria-current={active ? 'page' : undefined} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${active ? 'bg-tint text-navy' : 'text-navy hover:bg-slate-50 hover:text-navy'}`}><Icon aria-hidden="true" className="size-4 shrink-0 text-navy" />{linkLabel}{external && <span className="sr-only"> (mở tab mới)</span>}</Link>;
      })}
      {showLogout && <div className="mt-1 border-t border-slate-100 p-1"><ClinicLogoutButton compact={false} /></div>}
    </nav>}
  </div>;
}
