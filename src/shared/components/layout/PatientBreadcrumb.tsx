import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

/**
 * Trang cấp 1 không cần đường dẫn (header + h1 đã đủ); trang con chỉ hiện link quay lại trang cha.
 * `current` được giữ để các trang gọi cũ không phải đổi chữ ký.
 */
export function PatientBreadcrumb({ parent, contentWidth = publicContentWidth }: {
  current?: string;
  parent?: { label: string; href: string };
  contentWidth?: string;
}) {
  if (!parent) return null;

  return (
    <nav aria-label="Quay lại" className={`${contentWidth} pt-5 print:hidden sm:pt-6`}>
      <Link href={parent.href}
        className="-ml-1 inline-flex min-h-9 items-center gap-1 rounded-md px-1 text-sm font-medium text-slate-600 hover:text-primary-pressed focus-visible:outline-2 focus-visible:outline-primary-pressed">
        <ChevronLeft aria-hidden="true" className="size-4" />{parent.label}
      </Link>
    </nav>
  );
}
