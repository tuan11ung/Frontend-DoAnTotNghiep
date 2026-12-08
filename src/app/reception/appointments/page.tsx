import { ReceptionLoading } from '@/src/features/reception/ReceptionLoading';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ReceptionPage } from '@/src/features/reception/ReceptionPage';

export const metadata: Metadata = {
  title: 'Tra cứu lịch hẹn | MedConnect',
  description: 'Lễ tân tra cứu lịch hẹn theo ngày và tiếp nhận người khám tại cơ sở.',
  robots: { index: false, follow: false },
};

export default function ReceptionAppointmentsPage() {
  return <Suspense fallback={<ReceptionLoading section="appointments" />}>
    <ReceptionPage section="appointments" />
  </Suspense>;
}
