import Link from 'next/link';
import { FOCUS_RING } from './journey-styles';

export function BookNowLink({ className = '' }: { className?: string }) {
  return (
    <Link
      href="/booking"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-navy px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-pressed active:bg-primary-pressed ${FOCUS_RING} ${className}`}
    >
      Đặt lịch ngay
    </Link>
  );
}
