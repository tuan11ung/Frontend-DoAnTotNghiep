'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useClinicalNavigation } from '../hooks/use-clinical-navigation';
import { getStaffWorkspace } from '../utils/booking-return';

export function HomeWorkspaceRedirect({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { roles } = useClinicalNavigation();
  const destination = getStaffWorkspace(roles);

  useEffect(() => {
    if (destination) router.replace(destination);
  }, [destination, router]);

  if (destination) {
    return <p role="status" className="grid min-h-screen place-items-center text-sm text-slate-600">Đang mở trang làm việc…</p>;
  }

  return children;
}
