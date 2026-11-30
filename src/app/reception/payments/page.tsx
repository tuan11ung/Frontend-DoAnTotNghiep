import { ReceptionPendingScreen } from '@/src/features/reception/ReceptionPendingScreen';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ReceptionScreen } from '@/src/features/reception/ReceptionScreen';

export const metadata: Metadata = {
  title: 'Thu tiền tại quầy | MedConnect',
  description: 'Lễ tân tra cứu hóa đơn và xác nhận thu tiền khám, cận lâm sàng tại quầy.',
  robots: { index: false, follow: false },
};

export default function ReceptionPaymentsPage() {
  return <Suspense fallback={<ReceptionPendingScreen section="checkout" />}>
    <ReceptionScreen section="checkout" />
  </Suspense>;
}
