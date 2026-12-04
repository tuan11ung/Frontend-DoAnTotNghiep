import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { FOCUS_RING } from './journey-styles';

const GUIDE_HREF = '/guides/quy-trinh-dat-kham';

interface GuideLinkProps {
  /** `text`: link chữ (mobile); `outline`: nút viền (desktop). */
  variant: 'text' | 'outline';
  className?: string;
}

export function GuideLink({ variant, className = '' }: GuideLinkProps) {
  const base =
    variant === 'text'
      ? 'inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-brand-800 hover:text-brand-900 hover:underline'
      : 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2.5 text-sm font-bold text-brand-800 shadow-xs transition-colors hover:bg-blue-50';

  return (
    <Link href={GUIDE_HREF} className={`${base} ${FOCUS_RING} ${className}`}>
      Xem toàn bộ hướng dẫn
      <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );
}

export function BookNowLink({ className = '' }: { className?: string }) {
  return (
    <Link
      href="/booking"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-800 ${FOCUS_RING} ${className}`}
    >
      Đặt lịch ngay
      <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );
}
