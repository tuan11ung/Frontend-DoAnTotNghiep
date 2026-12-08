import { ReceptionLoading } from '@/src/features/reception/ReceptionLoading';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ReceptionPage } from '@/src/features/reception/ReceptionPage';

export const metadata: Metadata = {
  title: 'Tra cứu hóa đơn | MedConnect',
  description: 'Lễ tân tra cứu hóa đơn và xác nhận thu tiền khám, cận lâm sàng tại quầy.',
  robots: { index: false, follow: false },
};

export default function ReceptionPaymentsPage() {
  return <Suspense fallback={<ReceptionLoading section="checkout" />}>
    <ReceptionPage section="checkout" />
  </Suspense>;
}
