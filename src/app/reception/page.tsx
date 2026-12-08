import { ReceptionLoading } from '@/src/features/reception/ReceptionLoading';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ReceptionPage } from '@/src/features/reception/ReceptionPage';

export const metadata: Metadata = {
  title: 'Cổng lễ tân | MedConnect',
  description: 'Không gian tiếp đón, đăng ký khám, check-in và check-out cho lễ tân.',
  robots: { index: false, follow: false },
};

export default function ReceptionRoute() {
  return <Suspense fallback={<ReceptionLoading />}><ReceptionPage /></Suspense>;
}
