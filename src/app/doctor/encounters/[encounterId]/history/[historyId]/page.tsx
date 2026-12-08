import { Suspense } from 'react';
import type { Metadata } from 'next';
import { DoctorPastEncounterPage } from '@/src/features/doctor-consultation/past-encounter/DoctorPastEncounterPage';
export const metadata: Metadata = { title: 'Chi tiết phiên khám cũ | MedConnect Bác sĩ', robots: { index: false, follow: false } };
export default function DoctorPastEncounterRoute() {
  return <Suspense fallback={<p role="status" className="grid min-h-svh place-items-center bg-slate-50 text-sm text-slate-400">Đang kiểm tra quyền phiên khám…</p>}><DoctorPastEncounterPage /></Suspense>;
}
