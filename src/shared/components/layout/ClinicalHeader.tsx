'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Monitor, User } from 'lucide-react';
import { useClinicalNavigation } from '@/src/features/auth/hooks/use-clinical-navigation';
import { clinicalWorkspaceLabel, type ClinicalWorkspace } from '@/src/features/auth/utils/clinical-navigation';
import { useCallBoardTarget } from '@/src/features/doctor-queue/call-board-target';
import { PatientNotificationBell } from '@/src/features/notifications/components/PatientNotificationBell';
import { ClinicalAccountMenu, type ClinicalAccountLink } from './ClinicalAccountMenu';
import { AppHeader } from './AppHeader';
import { BrandWordmark } from './BrandWordmark';

export function ClinicalHeader({ workspace }: { workspace: ClinicalWorkspace }) {
  const pathname = usePathname();
  const navigation = useClinicalNavigation();
  const callBoard = useCallBoardTarget();

  // Bảng gọi số chỉ có ý nghĩa với bác sĩ đang mở trang hàng chờ, nên nằm trong menu tài khoản.
  const accountLinks: ClinicalAccountLink[] = [];
  if (workspace === 'doctor' && callBoard !== null) {
    accountLinks.push({
      href: `/queue?facility=${callBoard.hospitalId}&schedule=${encodeURIComponent(callBoard.scheduleId)}`,
      label: 'Mở bảng gọi số',
      Icon: Monitor,
      external: true,
    });
  }

  // Bác sĩ không nhận thông báo, nên không gắn chuông (chuông tự gọi API và mở kết nối riêng).
  let bell = null;
  if (workspace !== 'doctor') {
    bell = <PatientNotificationBell allowStaff />;
  }

  let trailing = null;
  if (navigation.ready) {
    if (navigation.links.length > 0) {
      trailing = <>
        {bell}
        <ClinicalAccountMenu key={pathname} additionalLinks={accountLinks} />
      </>;
    } else {
      trailing = <Link href="/patient/login" className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-tint-border bg-tint px-2.5 text-base font-bold text-primary hover:bg-tint-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed sm:px-4"><User aria-hidden="true" className="size-5" /><span className="hidden sm:inline">Đăng nhập</span><span className="sr-only sm:hidden">Đăng nhập</span></Link>;
    }
  }

  return <AppHeader variant="clinical" purpose="clinical-navigation-header">
    <Link aria-label="MedConnect Trang chủ" href="/" className="group flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:gap-2.5">
      <BrandWordmark tagline={clinicalWorkspaceLabel(workspace)} />
    </Link>
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">{trailing}</div>
  </AppHeader>;
}

export function ClinicalHeaderFallback() {
  return <div aria-hidden="true" className="h-20 border-b border-slate-100 bg-white" />;
}
