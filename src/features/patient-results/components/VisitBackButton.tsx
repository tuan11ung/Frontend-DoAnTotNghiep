import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

/** Nút "Quay lại" đặt dưới thẻ chi tiết lần khám, dùng chung cho màn bệnh nhân và bác sĩ. */
export function VisitBackButton({ href, label }: { href: string; label: string }) {
  return <Link href={href} aria-label={label} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-bold text-navy transition-colors hover:border-navy hover:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy">
    <ArrowLeft aria-hidden="true" className="size-4" />Quay lại
  </Link>;
}
