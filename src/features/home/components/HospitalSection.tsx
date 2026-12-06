'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Hospital, ArrowRight } from 'lucide-react';
import type { PublicHospital } from '../../public-data/public-api';
import Link from 'next/link';
import { PrimaryActionButton } from '@/src/shared/components/PrimaryActionButton';

const levels = { CENTRAL: 'Trung ương', PROVINCIAL: 'Tỉnh / Thành phố', DISTRICT: 'Quận / Huyện' };
const SELECT_CLASS =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-600 sm:w-auto sm:min-w-56';

export function HospitalSection({ hospitals, status }: { hospitals: PublicHospital[]; status: React.ReactNode }) {
  const router = useRouter();
  const [selectedLevel, setSelectedLevel] = useState('Tất cả');

  // Tìm theo tên/chuyên khoa đã có ở ô tìm kiếm trên banner; ở đây chỉ lọc nhanh theo tuyến.
  const filteredHospitals = useMemo(
    () => hospitals.filter((hosp) => selectedLevel === 'Tất cả' || hosp.level === selectedLevel),
    [hospitals, selectedLevel],
  );

  return (
    <section className="py-12 bg-white" data-purpose="hospital-booking-list" id="view-hospital">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Đặt khám trực tuyến với các Bệnh viện
          </h2>
          <p className="text-slate-500 text-sm sm:text-base mt-2">
            Chủ động chọn lịch hẹn - Đi khám không đợi chờ
          </p>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <select
            aria-label="Chọn Tuyến bệnh viện"
            className={SELECT_CLASS}
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
          >
            <option value="Tất cả">Tất cả Tuyến</option>
            {Object.entries(levels).map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </div>

        {/* Hospital List */}
        <div className="border-t border-slate-200 divide-y divide-slate-100">
          {filteredHospitals.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              {hospitals.length ? 'Không tìm thấy bệnh viện phù hợp với điều kiện lọc.' : status}
            </div>
          ) : (
            filteredHospitals.map((hospital) => (
              <div
                key={hospital.id}
                className="group relative flex flex-col justify-between gap-4 rounded-2xl border border-transparent px-3 py-5 transition-all hover:border-slate-100 hover:bg-slate-50/70 hover:shadow-2xs md:flex-row md:items-center"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full border border-slate-200 p-1 flex items-center justify-center bg-white shadow-xs flex-shrink-0 group-hover:scale-105 transition-transform">
                    <div className="w-full h-full rounded-full border-2 border-brand-100 text-brand-700 bg-brand-50 flex items-center justify-center">
                      <Hospital className="size-6" />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-bold">
                        {/* Link kéo giãn phủ cả dòng: bấm đâu trong dòng cũng vào chi tiết, và dùng được bằng bàn phím. */}
                        <Link
                          href={`/hospitals/${hospital.id}`}
                          className="text-slate-900 transition-colors group-hover:text-brand-700 after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
                        >
                          {hospital.name}
                        </Link>
                      </h3>
                      {hospital.level && (
                        <span className="px-2 py-0.5 text-[10px] font-bold bg-brand-50 text-brand-700 rounded">
                          {levels[hospital.level]}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span>{hospital.address || hospital.province || 'Chưa cập nhật địa chỉ'}</span>
                    </p>
                  </div>
                </div>

                {/* Nút nằm trên link kéo giãn để vẫn bấm được riêng. */}
                <div className="relative z-10 grid w-full shrink-0 md:w-auto">
                  <PrimaryActionButton
                    size="comfortable"
                    onClick={() => router.push(`/booking?hospitalId=${encodeURIComponent(hospital.id)}`)}
                  >
                    Đặt khám
                  </PrimaryActionButton>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 flex justify-center">
          <Link
            href="/hospitals"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-bold text-brand-800 hover:text-brand-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
          >
            Xem tất cả bệnh viện
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
