'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { useBookingReturnTo } from '../hooks/use-booking-return-to';
import { getStoredAuthSession } from '../utils/auth-storage';
import { getStaffWorkspace } from '../utils/booking-return';

type VisitorStatus = 'checking' | 'guest' | 'redirecting';

/** Nơi đưa người đã đăng nhập đến khi họ mở lại trang đăng nhập, đăng ký. */
function getSignedInDestination(roles: readonly string[], returnTo: string | null): string {
  const staffWorkspace = getStaffWorkspace(roles);
  if (staffWorkspace !== null) {
    return staffWorkspace;
  }
  // Đang đặt khám dở thì quay lại đặt khám.
  if (returnTo !== null && roles.includes('PATIENT')) {
    return returnTo;
  }
  return '/';
}

/**
 * Chỉ cho khách chưa đăng nhập xem nội dung (trang đăng nhập, đăng ký).
 * Chỉ kiểm tra lúc mở trang: việc chuyển trang ngay sau khi đăng nhập do form tự xử lý.
 * Phiên nằm trong storage của trình duyệt nên chỉ kiểm tra được ở phía client.
 */
export function GuestOnly({ children }: { children: ReactNode }) {
  const router = useRouter();
  const returnTo = useBookingReturnTo();
  const [status, setStatus] = useState<VisitorStatus>('checking');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const session = getStoredAuthSession();
      if (session === null) {
        setStatus('guest');
        return;
      }
      setStatus('redirecting');
      // replace để nút Back không quay lại form đăng nhập.
      router.replace(getSignedInDestination(session.roles, returnTo));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [returnTo, router]);

  if (status !== 'guest') {
    return (
      <div role="status" className="flex flex-1 items-center justify-center py-20 text-sm text-slate-500">
        Đang tải…
      </div>
    );
  }

  return children;
}
