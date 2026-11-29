import { PublicLayout } from '@/src/shared/components/layout/PublicLayout';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { VnpayReturnPage } from '@/src/features/patient-payments/VnpayReturnPage';

export const metadata: Metadata = { title: 'Kết quả VNPAY | MedConnect', robots: { index: false, follow: false }, referrer: 'no-referrer' };
export default function Page() {
  return <PublicLayout background="muted"><Suspense fallback={<p role="status" className={`${publicContentWidth} py-8 text-sm text-slate-500`}>Đang tải kết quả…</p>}><VnpayReturnPage /></Suspense></PublicLayout>;
}
