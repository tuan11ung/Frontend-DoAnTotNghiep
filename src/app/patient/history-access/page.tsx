import { PublicLayout } from '@/src/shared/components/layout/PublicLayout';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { HistoryAccessPage } from '@/src/features/patient-profile/history-access/HistoryAccessPage';

export const metadata: Metadata = {
  title: 'Nhật ký truy cập hồ sơ | MedConnect',
  description: 'Theo dõi ai đã đọc hồ sơ y tế của bạn.',
  robots: { index: false, follow: false },
};

export default function HistoryAccessRoute() {
  return <PublicLayout background="muted"><Suspense fallback={<p role="status" className={`${publicContentWidth} py-8 text-sm text-slate-500`}>Đang tải nhật ký truy cập…</p>}><HistoryAccessPage /></Suspense></PublicLayout>;
}
