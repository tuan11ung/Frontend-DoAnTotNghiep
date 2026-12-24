import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

/** Nút "Quay lại" ở góc phải, ngang hàng tiêu đề trang chi tiết lần khám, dùng chung cho màn bệnh nhân và bác sĩ. */
export function VisitBackButton({ href, label }: { href: string; label: string }) {
  return <Link href={href} aria-label={label} className="inline-flex min-h-10 shrink-0 items-center gap-2 self-start rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-navy transition-colors hover:bg-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
    <ArrowLeft aria-hidden="true" className="size-3.5" />Quay lại
  </Link>;
}
