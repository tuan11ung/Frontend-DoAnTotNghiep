'use client';

import React from 'react';
import { Hospital } from 'lucide-react';
import { AppointmentTabType } from '@/src/types/medical';

interface AppointmentTabsProps {
  activeTab: AppointmentTabType;
  onTabChange: (tab: AppointmentTabType) => void;
}

export const AppointmentTabs: React.FC<AppointmentTabsProps> = ({ activeTab, onTabChange }) => {
  return (
    <section
      className="bg-white border-b border-slate-200 relative -mt-8 mx-4 sm:mx-6 lg:mx-auto max-w-7xl rounded-2xl shadow-lg z-20"
      data-purpose="quick-appointment-category-tabs"
      id="sub-nav-tabs"
    >
      <div className="flex flex-col px-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        <nav aria-label="Loại hình đặt khám" className="flex items-center justify-center sm:justify-start sm:gap-6 overflow-x-auto custom-scrollbar-hide">
          {/* Tab 1: Bác sĩ */}
          {/* Doctor booking tab temporarily hidden.
          <button
            className={`flex-shrink-0 flex items-center gap-2.5 py-4 px-3 sm:px-5 text-sm transition-colors cursor-pointer ${
              activeTab === 'doctor'
                ? 'font-bold text-brand-700 border-b-2 border-brand-700'
                : 'font-semibold text-slate-600 hover:text-brand-700 border-b-2 border-transparent hover:border-slate-300'
            }`}
            onClick={() => onTabChange('doctor')}
            type="button"
            id="tab-btn-doctor"
            aria-pressed={activeTab === 'doctor'}
          >
            <Stethoscope className={`w-4 h-4 ${activeTab === 'doctor' ? 'text-brand-700' : 'text-slate-400'}`} />
            <span>Đặt khám Bác sĩ</span>
          </button>
          */}

          {/* Tab 2: Bệnh viện */}
          <button
            className={`flex-shrink-0 flex items-center gap-2.5 py-4 px-3 sm:px-5 text-sm transition-colors cursor-pointer ${
              activeTab === 'hospital'
                ? 'font-bold text-brand-700 border-b-2 border-brand-700'
                : 'font-semibold text-slate-600 hover:text-brand-700 border-b-2 border-transparent hover:border-slate-300'
            }`}
            onClick={() => onTabChange('hospital')}
            type="button"
            id="tab-btn-hospital"
            aria-pressed={activeTab === 'hospital'}
          >
            <Hospital className={`w-4 h-4 ${activeTab === 'hospital' ? 'text-brand-700' : 'text-slate-400'}`} />
            <span>Đặt khám Bệnh viện</span>
          </button>
        </nav>
        <nav aria-label="Khám phá thông tin" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-slate-100 px-3 py-3 text-[11px] font-semibold text-slate-500 lg:border-0 lg:px-0 lg:py-0">
          <a href="#hospital-network" className="rounded-sm hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-brand-700">Hệ thống bệnh viện ↗</a>
          <a href="#home-journey" className="rounded-sm hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-brand-700">Quy trình 5 bước ↗</a>
          <a href="#home-knowledge" className="rounded-sm hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-brand-700">Cẩm nang & BHYT ↗</a>
        </nav>
      </div>
    </section>
  );
};
