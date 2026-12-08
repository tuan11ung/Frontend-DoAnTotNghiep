import { Suspense } from 'react';
import type { Metadata } from 'next';
import { NotableEncountersPage } from '@/src/features/hospital-leader/NotableEncountersPage';

export const metadata: Metadata = { title: 'Ca khám đáng chú ý | MedConnect', robots: { index: false, follow: false } };
export default function NotableEncountersRoute() {
  return <Suspense fallback={<p role="status" className="p-8">Đang tải…</p>}><NotableEncountersPage /></Suspense>;
}
