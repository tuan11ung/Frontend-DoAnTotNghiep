import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

export function PatientBreadcrumb({ current, parent, contentWidth = publicContentWidth }: {
  current: string;
  parent?: { label: string; href: string };
  contentWidth?: string;
}) {
  const link = 'rounded-sm hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600';

  return (
    <nav aria-label="Đường dẫn" className="border-b border-slate-200 bg-white print:hidden">
      <ol className={`${contentWidth} flex flex-wrap items-center gap-x-2 gap-y-1 py-3.5 text-xs font-medium leading-5 text-slate-600 sm:text-sm`}>
        <li>
          <Link href="/" className={`inline-flex items-center gap-1.5 ${link}`}>
            <Home aria-hidden="true" className="size-3.5" /> Trang chủ
          </Link>
        </li>
        {parent && <li className="flex items-center gap-2">
          <ChevronRight aria-hidden="true" className="size-3 shrink-0 text-slate-400" />
          <Link href={parent.href} className={link}>{parent.label}</Link>
        </li>}
        <li className="flex items-center gap-2">
          <ChevronRight aria-hidden="true" className="size-3 shrink-0 text-slate-400" />
          <span aria-current="page" className="font-bold text-blue-700">{current}</span>
        </li>
      </ol>
    </nav>
  );
}
