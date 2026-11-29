import { PublicLayout } from '@/src/shared/components/layout/PublicLayout';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PatientPaymentsPage } from '@/src/features/patient-payments/PatientPaymentsPage';
export const metadata: Metadata = { title: 'Thanh toán & hóa đơn | MedConnect', description: 'Xem hóa đơn lượt khám, lịch sử thanh toán và biên lai điện tử.', robots: { index: false, follow: false } };
export default function PatientPaymentsRoute() {
  return <PublicLayout background="muted"><Suspense fallback={<p role="status" className={`${publicContentWidth} py-12 text-sm text-slate-500`}>Đang tải thông tin thanh toán…</p>}><PatientPaymentsPage /></Suspense></PublicLayout>;
}
