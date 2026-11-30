import { ReceptionPendingScreen } from '@/src/features/reception/ReceptionPendingScreen';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ReceptionScreen } from '@/src/features/reception/ReceptionScreen';

export const metadata: Metadata = {
  title: 'Cổng lễ tân | MedConnect',
  description: 'Không gian tiếp đón, đăng ký khám, check-in và check-out cho lễ tân.',
  robots: { index: false, follow: false },
};

export default function ReceptionPage() {
  return <Suspense fallback={<ReceptionPendingScreen />}><ReceptionScreen /></Suspense>;
}
