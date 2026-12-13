import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { PublicHeader } from '@/shared/components/layout/PublicHeader';
import { PublicFooter } from '@/src/shared/components/layout/PublicFooter';
import { SearchPage as SearchFeaturePage, SearchPageSkeleton } from '@/src/features/search/SearchPage';

export const metadata: Metadata = {
  title: 'Kết quả tìm kiếm & Đặt khám - MedConnect',
  description: 'Tìm kiếm bệnh viện, phòng khám, bác sĩ chuyên khoa và đặt lịch khám trực tuyến nhanh chóng với MedConnect.',
};

export default function SearchPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white overflow-x-hidden selection:bg-tint-border selection:text-primary">
      <PublicHeader />
      <main className="flex-1 flex flex-col">
        <Suspense fallback={<SearchPageSkeleton />}>
          <SearchFeaturePage />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}
