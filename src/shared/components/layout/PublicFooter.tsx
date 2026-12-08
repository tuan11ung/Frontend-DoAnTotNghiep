import React from 'react';
import Link from 'next/link';
import { Activity } from 'lucide-react';
import { FOOTER_COLUMN_TITLE, LOGO_WORDMARK } from '@/src/shared/styles/public-typography';
import { publicContentWidth } from './public-content-width';

/** Giống một DTO trong Java: chữ hiển thị và đường dẫn. */
interface FooterLink {
  label: string;
  href: string;
}

const ABOUT_LINKS: FooterLink[] = [
  { label: 'Giới thiệu về chúng tôi', href: '/#gioi-thieu' },
  { label: 'Chính sách bảo mật dữ liệu', href: '/#bao-mat' },
  { label: 'Hệ thống bệnh viện', href: '/hospitals' },
];

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';

/** Một cột link dọc. links giống tham số List<FooterLink> trong Java. */
function FooterLinkList({ links }: { links: FooterLink[] }) {
  return (
    <ul className="flex flex-col items-start gap-1">
      {links.map(link => (
        <li key={link.href}>
          <Link href={link.href} className={`inline-block py-1 text-sm font-medium hover:text-white hover:underline ${FOCUS_RING}`}>
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export const PublicFooter: React.FC = () => {
  return (
    <footer className="border-t border-white/15 bg-navy text-white/85" data-purpose="site-main-footer">
      <div className={publicContentWidth}>
        {/* Tầng trên: thương hiệu và mô tả bên trái, rồi hai cột "Về MedConnect" và "Liên hệ". */}
        <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr] lg:gap-12">
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-white">
                <Activity aria-hidden="true" className="size-5" />
              </div>
              <span className={`${LOGO_WORDMARK} text-white`}>
                {/* brand-teal-on-dark: cùng sắc với teal ở header nhưng đọc được trên nền navy (5,5:1). */}
                Med<span className="text-brand-teal-on-dark">Connect</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed font-medium text-white/85">
              Đặt lịch khám bệnh viện trực tuyến: chọn chuyên khoa, chọn giờ còn trống và nhận phiếu khám trước khi đến.
            </p>
          </div>
          <nav aria-label="Về MedConnect">
            <h2 className={FOOTER_COLUMN_TITLE}>Về MedConnect</h2>
            <div className="mt-3">
              <FooterLinkList links={ABOUT_LINKS} />
            </div>
          </nav>
          <div>
            <h2 className={FOOTER_COLUMN_TITLE}>Liên hệ</h2>
            <address className="mt-3 flex flex-col items-start gap-1 text-sm font-medium not-italic">
              <a href="tel:+842838225555" className={`py-1 tabular-nums hover:text-white hover:underline ${FOCUS_RING}`}>
                (028) 3822-5555 (24/7)
              </a>
              <a href="mailto:hotro@medconnect.vn" className={`py-1 hover:text-white hover:underline ${FOCUS_RING}`}>
                hotro@medconnect.vn
              </a>
            </address>
          </div>
        </div>

        {/* Tầng dưới: sm:pr-20 chừa chỗ cho nút chat nổi ở góc phải. */}
        <div className="flex flex-col gap-1 border-t border-white/15 py-4 text-sm font-medium text-white/85 sm:flex-row sm:justify-between sm:pr-20">
          <p>© 2026 MedConnect. Bảo lưu mọi quyền.</p>
        </div>
      </div>
    </footer>
  );
};
