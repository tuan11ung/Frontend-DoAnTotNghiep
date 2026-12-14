import type { ReactNode, Ref } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronLeft } from 'lucide-react';
import { PAGE_TITLE, PAGE_TITLE_ON_DARK } from '@/src/shared/styles/public-typography';
import { publicContentWidth } from './public-content-width';

interface PageHeaderProps {
  title: string;
  /** Để trang gọi có thể focus lại vào tiêu đề sau một thao tác. */
  titleRef?: Ref<HTMLHeadingElement>;
  description?: ReactNode;
  /** Link quay lại trang cha, chỉ dùng cho trang con. */
  back?: { label: string; href: string };
  /** 'link' (mặc định): chữ kiểu đường dẫn. 'button': nút viền, chỉ dùng với tone 'plain'. */
  backVariant?: 'link' | 'button';
  /** Dropdown chọn hồ sơ, nút hành động của cả trang: luôn nằm bên phải tiêu đề. */
  actions?: ReactNode;
  /** Thanh tab chuyển giao diện trong trang (UnderlineTabs tone="dark"). */
  tabs?: ReactNode;
  /** 'band' (mặc định): dải navy full-width. 'plain': tiêu đề trơn trên nền trang, giống trang Lịch khám của tôi. */
  tone?: 'band' | 'plain';
  /** true: vạch đỏ ngắn dưới tiêu đề, giống trang Lịch khám của tôi (chỉ dùng với tone 'plain'). */
  accent?: boolean;
}

/** Dải header navy của các trang bệnh nhân: tiêu đề trái, hành động phải, tab nằm sát mép dưới. */
export function PageHeader({ title, titleRef, description, back, backVariant = 'link', actions, tabs, tone = 'band', accent = false }: PageHeaderProps) {
  const plain = tone === 'plain';
  let bottomSpace = 'pb-6 sm:pb-8';
  let tabsElement: ReactNode = null;
  if (tabs) {
    // Vạch chân của tab đóng vai trò mép dưới nên không cần khoảng đệm.
    bottomSpace = '';
    tabsElement = <div className="mt-5 sm:mt-6">{tabs}</div>;
  }

  let backElement: ReactNode = null;
  if (back) {
    const backColor = plain ? 'text-ink-muted hover:text-ink focus-visible:outline-primary' : 'text-white/85 hover:text-white focus-visible:outline-white';
    backElement = <Link href={back.href} className={`mb-2 -ml-1 inline-flex min-h-9 items-center gap-1 px-1 text-base font-semibold focus-visible:outline-2 ${backColor}`}>
      <ChevronLeft aria-hidden="true" className="size-5" />{back.label}
    </Link>;
    if (backVariant === 'button') {
      backElement = <Link href={back.href} aria-label={`Quay lại ${back.label}`} className="mb-3 inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-bold text-navy transition-colors hover:border-navy hover:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy">
        <ArrowLeft aria-hidden="true" className="size-4" />Quay lại
      </Link>;
    }
  }

  return (
    <div className={plain ? 'print:hidden' : 'bg-navy print:hidden'}>
      <div className={`${publicContentWidth} pt-6 sm:pt-8 ${plain ? 'pb-0' : bottomSpace}`}>
        {backElement}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8">
          <div className="min-w-0">
            <h1 ref={titleRef} tabIndex={-1} className={`outline-none wrap-anywhere ${plain ? PAGE_TITLE : PAGE_TITLE_ON_DARK}`}>{title}</h1>
            {accent && <div aria-hidden="true" className="mt-2 h-1 w-28 rounded-full bg-danger" />}
            {description && <p className={`mt-2 text-base leading-relaxed font-medium ${plain ? 'text-ink-muted' : 'text-white/85'}`}>{description}</p>}
          </div>
          {actions && <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center md:shrink-0">{actions}</div>}
        </div>
        {tabsElement}
      </div>
    </div>
  );
}
