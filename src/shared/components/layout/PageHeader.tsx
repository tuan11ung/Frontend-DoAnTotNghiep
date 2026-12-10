import type { ReactNode, Ref } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { PAGE_TITLE_ON_DARK } from '@/src/shared/styles/public-typography';
import { publicContentWidth } from './public-content-width';

interface PageHeaderProps {
  title: string;
  /** Để trang gọi có thể focus lại vào tiêu đề sau một thao tác. */
  titleRef?: Ref<HTMLHeadingElement>;
  description?: ReactNode;
  /** Link quay lại trang cha, chỉ dùng cho trang con. */
  back?: { label: string; href: string };
  /** Dropdown chọn hồ sơ, nút hành động của cả trang: luôn nằm bên phải tiêu đề. */
  actions?: ReactNode;
  /** Thanh tab chuyển giao diện trong trang (UnderlineTabs tone="dark"). */
  tabs?: ReactNode;
}

/** Dải header navy của các trang bệnh nhân: tiêu đề trái, hành động phải, tab nằm sát mép dưới. */
export function PageHeader({ title, titleRef, description, back, actions, tabs }: PageHeaderProps) {
  let bottomSpace = 'pb-6 sm:pb-8';
  let tabsElement: ReactNode = null;
  if (tabs) {
    // Vạch chân của tab đóng vai trò mép dưới nên không cần khoảng đệm.
    bottomSpace = '';
    tabsElement = <div className="mt-5 sm:mt-6">{tabs}</div>;
  }

  let backElement: ReactNode = null;
  if (back) {
    backElement = <Link href={back.href} className="mb-2 -ml-1 inline-flex min-h-9 items-center gap-1 px-1 text-base font-semibold text-white/85 hover:text-white focus-visible:outline-2 focus-visible:outline-white">
      <ChevronLeft aria-hidden="true" className="size-5" />{back.label}
    </Link>;
  }

  return (
    <div className="bg-navy print:hidden">
      <div className={`${publicContentWidth} pt-6 sm:pt-8 ${bottomSpace}`}>
        {backElement}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8">
          <div className="min-w-0">
            <h1 ref={titleRef} tabIndex={-1} className={`outline-none wrap-anywhere ${PAGE_TITLE_ON_DARK}`}>{title}</h1>
            {description && <p className="mt-2 text-base leading-relaxed font-medium text-white/85">{description}</p>}
          </div>
          {actions && <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center md:shrink-0">{actions}</div>}
        </div>
        {tabsElement}
      </div>
    </div>
  );
}
