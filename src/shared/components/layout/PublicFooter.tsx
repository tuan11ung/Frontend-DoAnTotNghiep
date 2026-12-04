'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Activity, Phone, Mail, MapPin } from 'lucide-react';
import { AppointmentTabType } from '@/src/shared/types/medical';

interface PublicFooterProps {
  onSelectTab?: (tab: AppointmentTabType) => void;
}

export const PublicFooter: React.FC<PublicFooterProps> = ({ onSelectTab }) => {
  const router = useRouter();

  const handleServiceClick = (tab: AppointmentTabType) => {
    if (onSelectTab) {
      onSelectTab(tab);
    }
    router.push(`/search?type=${tab}`);
  };
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800" data-purpose="site-main-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-slate-800 pb-10 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3 lg:gap-12">
          {/* Brand & Contact Col */}
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                <Activity className="w-5 h-5" />
              </div>
              <span className="text-2xl font-extrabold text-white">
                Med<span className="text-emerald-400">Connect</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-6">
              Nền tảng công nghệ y tế kết nối người bệnh với mạng lưới bác sĩ và bệnh viện uy tín hàng đầu trên toàn quốc.
            </p>
            <div className="space-y-2.5 text-xs text-slate-300">
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <span>
                  Hotline: <strong className="text-white">(028) 3822-5555</strong> (24/7)
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <span>
                  Hỗ trợ: <span className="text-white">hotro@medconnect.vn</span>
                </span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <span>Tòa nhà MedConnect, Quận 1, TP. Hồ Chí Minh</span>
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Dịch vụ y tế</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link className="hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" href="/guides/quy-trinh-dat-kham">Quy trình đặt khám – khám bệnh</Link></li>
              <li>
                <button
                  onClick={() => handleServiceClick('hospital')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                  type="button"
                >
                  Đặt khám Bệnh viện Công &amp; Tư
                </button>
              </li>
            </ul>
          </div>

          {/* About MedConnect */}
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Về MedConnect</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link className="hover:text-white transition-colors" href="/#gioi-thieu">
                  Giới thiệu về chúng tôi
                </Link>
              </li>
              <li>
                <Link className="hover:text-white transition-colors" href="/#bao-mat">
                  Chính sách bảo mật dữ liệu
                </Link>
              </li>
              <li>
                <Link className="hover:text-white transition-colors" href="/hospitals">
                  Hệ thống bệnh viện
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright Bottom Bar */}
        <div className="flex justify-center pt-6 text-center text-xs text-slate-500">
          <p>© 2025 MedConnect Medical Services JSC. Tất cả các quyền được bảo lưu.</p>
        </div>
      </div>
    </footer>
  );
};
