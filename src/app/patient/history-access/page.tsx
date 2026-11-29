import { PublicLayout } from '@/src/shared/components/layout/PublicLayout';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { HistoryAccessPage } from '@/src/features/patient-profile/history-access/HistoryAccessPage';

export const metadata: Metadata = {
  title: 'Quyền truy cập bệnh sử | MedConnect',
  description: 'Quản lý quyền xem bệnh sử và theo dõi nhật ký truy cập hồ sơ.',
  robots: { index: false, follow: false },
};

export default function HistoryAccessRoute() {
  return <PublicLayout background="muted"><Suspense fallback={<p role="status" className={`${publicContentWidth} py-8 text-sm text-slate-500`}>Đang tải quyền truy cập bệnh sử…</p>}><HistoryAccessPage /></Suspense></PublicLayout>;
}
