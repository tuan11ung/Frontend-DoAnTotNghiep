import { PublicLayout } from '@/src/shared/components/layout/PublicLayout';
import { resultsContentWidth } from '@/src/features/patient-results/components/patient-result-styles';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PatientResultsPage as ResultsContent } from '@/src/features/patient-results/PatientResultsPage';

export const metadata: Metadata = {
  title: 'Kết quả khám bệnh | MedConnect',
  description: 'Xem các ca khám và theo dõi trạng thái dịch vụ cận lâm sàng đã được bác sĩ chỉ định.',
  robots: { index: false, follow: false },
};

export default function PatientResultsPage() {
  return (
    <PublicLayout background="muted">
        <Suspense fallback={<div role="status" className={`${resultsContentWidth} py-16 text-sm text-slate-500`}>Đang tải kết quả khám bệnh…</div>}>
          <ResultsContent />
        </Suspense>
      </PublicLayout>
  );
}
