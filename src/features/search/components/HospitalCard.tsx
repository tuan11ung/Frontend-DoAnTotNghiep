'use client';

import React from 'react';
import Image from 'next/image';
import {
  MapPin,
  Clock,
  Phone,
  Hospital,
  Sparkles,
  Stethoscope,
  Flame,
  Check,
} from 'lucide-react';
import { SearchFacility } from '@/src/types/search';

interface HospitalCardProps {
  facility: SearchFacility;
  onBook: (facility: SearchFacility) => void;
  onViewDetails?: (facility: SearchFacility) => void;
}

export const HospitalCard: React.FC<HospitalCardProps> = ({
  facility,
  onViewDetails,
}) => {
  const renderFallbackLogo = () => {
    switch (facility.iconFallback) {
      case 'spa':
        return (
          <div className="w-full h-full rounded-xl bg-gradient-to-br from-emerald-100 to-teal-200 flex flex-col items-center justify-center text-emerald-700 p-1 text-center">
            <Sparkles className="w-8 h-8 mb-1" />
            <span className="text-[10px] font-extrabold tracking-tight leading-tight">
              {facility.fallbackTitle || 'Y HỌC CỔ TRUYỀN'}
            </span>
          </div>
        );
      case 'emergency':
        return (
          <div className="w-full h-full rounded-xl bg-gradient-to-br from-tint-border to-tint-border flex flex-col items-center justify-center text-primary p-1 text-center">
            <Flame className="w-8 h-8 mb-1" />
            <span className="text-[10px] font-extrabold tracking-tight leading-tight">
              {facility.fallbackTitle || 'BV ĐA KHOA'}
            </span>
          </div>
        );
      case 'stethoscope':
        return (
          <div className="w-full h-full rounded-xl bg-gradient-to-br from-tint-border to-tint-border flex flex-col items-center justify-center text-primary p-1 text-center">
            <Stethoscope className="w-8 h-8 mb-1" />
            <span className="text-[10px] font-extrabold tracking-tight leading-tight">
              {facility.fallbackTitle || 'PHÒNG KHÁM'}
            </span>
          </div>
        );
      case 'hospital':
      default:
        return (
          <div className="w-full h-full rounded-xl bg-gradient-to-br from-slate-100 to-tint-border flex flex-col items-center justify-center text-primary p-1 text-center">
            <Hospital className="w-8 h-8 mb-1" />
            <span className="text-[10px] font-extrabold tracking-tight leading-tight">
              {facility.fallbackTitle || 'BỆNH VIỆN'}
            </span>
          </div>
        );
    }
  };

  return (
    <article className="w-full bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:border-tint-border transition-all duration-300 relative group">
      <div className="flex flex-col md:flex-row items-start gap-4 sm:gap-6">
        {/* Hospital Logo / Image */}
        <div
          onClick={() => onViewDetails?.(facility)}
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-slate-50 flex-shrink-0 flex items-center justify-center p-2 overflow-hidden shadow-inner relative border border-slate-100 cursor-pointer hover:border-tint-border transition-colors"
        >
          {facility.logoUrl ? (
            <Image
              alt={`Logo ${facility.name}`}
              className="w-full h-full object-contain rounded-xl transition-transform duration-300 group-hover:scale-105"
              src={facility.logoUrl}
              width={112}
              height={112}
              unoptimized
            />
          ) : (
            renderFallbackLogo()
          )}

          {facility.isVerified && (
            <span
              className="absolute bottom-1 right-1 bg-primary text-white rounded-full p-1 shadow-xs"
              title="Đã xác thực MedConnect"
            >
              <Check className="w-3 h-3 stroke-[3]" />
            </span>
          )}
        </div>

        {/* Hospital Main Content */}
        <div className="flex-1 flex flex-col justify-between w-full min-w-0">
          <div>
            {/* Header Row: Title */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
              <h2
                onClick={() => onViewDetails?.(facility)}
                className="text-base sm:text-lg font-bold text-slate-900 hover:text-primary-pressed transition-colors cursor-pointer"
              >
                {facility.name}
              </h2>

            </div>

            {/* Department Badges Ribbon */}
            <div className="flex flex-wrap items-center gap-1.5 py-1.5">
              {facility.specialties.map((spec) => (
                <span
                  key={spec}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-tint-border hover:text-primary-pressed transition-colors"
                >
                  {spec}
                </span>
              ))}
              {facility.extraSpecialtiesCount && facility.extraSpecialtiesCount > 0 && (
                <span className="px-2.5 py-1 rounded-lg bg-tint text-primary text-xs font-bold">
                  +{facility.extraSpecialtiesCount} khoa khác
                </span>
              )}
            </div>

            {/* Key Information List (Location, Hours, Phone) */}
            <div className="flex flex-col gap-1.5 pt-2 text-slate-600 text-xs sm:text-sm">
              {/* Address */}
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                <span className="text-slate-800">{facility.address}</span>
              </div>

              {/* Hours & Phone */}
              <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs sm:text-sm">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>{facility.workingHours}</span>
                </div>
                <span className="text-slate-300 hidden sm:inline">|</span>
                <div className="flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="font-mono text-primary font-semibold">{facility.phone}</span>
                </div>
              </div>

            </div>
          </div>

          {/* Footer: Call to Action Buttons */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-end gap-3 pt-3 mt-3 border-t border-slate-100">
            {/* Action buttons */}
            <div className="flex items-center gap-2.5 w-full sm:w-auto">


              <button
                type="button"
                className="flex-1 sm:flex-none px-6 py-2.5 bg-primary hover:bg-primary-pressed text-white text-xs sm:text-sm font-bold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                onClick={() => onViewDetails?.(facility)}
              >
                <span>Xem chi tiết</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
