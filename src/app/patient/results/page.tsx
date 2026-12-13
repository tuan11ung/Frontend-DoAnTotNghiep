import { PublicLayout } from '@/src/shared/components/layout/PublicLayout';
import { PageHeader } from '@/src/shared/components/layout/PageHeader';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PatientResultsPage as ResultsContent } from '@/src/features/patient-results/PatientResultsPage';

export const metadata: Metadata = {
  title: 'Lịch sử khám | MedConnect',
  description: 'Xem lại các lần khám và kết quả của bạn và người thân.',
  robots: { index: false, follow: false },
};

export default function PatientResultsPage() {
  return (
    <PublicLayout background="muted">
        <Suspense fallback={<PageHeader tone="plain" accent title="Lịch sử khám" />}>
          <ResultsContent />
        </Suspense>
      </PublicLayout>
  );
}
