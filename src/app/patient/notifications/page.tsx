import { PublicLayout } from '@/src/shared/components/layout/PublicLayout';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { NotificationsPage } from '@/src/features/notifications/NotificationsPage';

export const metadata: Metadata = { title: 'Thông báo | MedConnect', description: 'Theo dõi thông báo lịch khám, kết quả và hồ sơ bệnh nhân.', robots: { index: false, follow: false } };
export default function PatientNotificationsRoute() {
  return <PublicLayout background="muted"><Suspense fallback={<div role="status" className={`${publicContentWidth} py-12 text-sm text-slate-500`}>Đang tải thông báo…</div>}><NotificationsPage /></Suspense></PublicLayout>;
}
