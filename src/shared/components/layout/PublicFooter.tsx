'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Mail, Phone } from 'lucide-react';
import { businessNow } from '@/src/shared/lib/business-time';
import { publicContentWidth } from './public-content-width';

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';
const FOOTER_LINK = `transition-colors hover:text-white hover:underline ${FOCUS_RING}`;

/** Dấu ngăn "|" giữa các mục, chỉ để trang trí nên ẩn với trình đọc màn hình. */
function Divider({ hideOnMobile = false }: { hideOnMobile?: boolean }) {
  const visibility = hideOnMobile ? 'hidden sm:inline' : '';
  return <span aria-hidden="true" className={`text-white/25 ${visibility}`}>|</span>;
}

// Lệch giờ máy quá mức này thì coi là đang chạy giờ demo (bỏ qua sai số đồng hồ máy).
const DEMO_GAP_MS = 5 * 60 * 1000;

/** Giờ hệ thống dạng chữ mờ, chỉ hiện khi khác giờ thật. */
function DemoTime() {
  const [label, setLabel] = useState('');

  useEffect(() => {
    function update() {
      const now = businessNow();
      if (Math.abs(now.getTime() - Date.now()) < DEMO_GAP_MS) {
        setLabel('');
        return;
      }
      setLabel(now.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false }));
    }
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (label === '') {
    return null;
  }
  return <p className="font-normal text-white/40 tabular-nums">{label}</p>;
}

/** Footer một hàng (theo Stitch "Hồ sơ cá nhân"): bản quyền và chính sách bên trái, liên hệ bên phải. */
export const PublicFooter: React.FC = () => {
  return (
    <footer className="bg-navy text-white/85" data-purpose="site-main-footer">
      <div className={`${publicContentWidth} py-5`}>
        {/* sm:pr-16 chừa chỗ cho nút chat nổi ở góc phải. */}
        <div className="flex flex-col justify-between gap-4 text-xs font-semibold sm:pr-16 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p>© 2026 MedConnect</p>
            <DemoTime />
            <Divider hideOnMobile />
            <div className="flex items-center gap-3">
              <Link href="/#bao-mat" className={FOOTER_LINK}>Điều khoản sử dụng</Link>
              <Divider />
              <Link href="/#bao-mat" className={FOOTER_LINK}>Chính sách bảo mật</Link>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <a href="tel:+842838225555" className={`inline-flex items-center gap-2 ${FOOTER_LINK}`}>
              <Phone aria-hidden="true" className="size-4" />
              <span className="font-bold tracking-wide text-white tabular-nums">(028) 3822-5555</span>
            </a>
            <Divider hideOnMobile />
            <a href="mailto:hotro@medconnect.vn" className={`inline-flex items-center gap-2 ${FOOTER_LINK}`}>
              <Mail aria-hidden="true" className="size-4" />
              <span>hotro@medconnect.vn</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
