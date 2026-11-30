import { FacilityPendingScreen } from '@/src/features/facility-admin/FacilityPendingScreen';
import { Suspense, type ReactNode } from 'react';

export default function FacilityAdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<FacilityPendingScreen />}>
      {children}
    </Suspense>
  );
}
