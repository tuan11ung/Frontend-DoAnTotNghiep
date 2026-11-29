import { PublicLayout } from '@/src/shared/components/layout/PublicLayout';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { PatientAppointmentsPage } from '@/src/features/patient-appointments/PatientAppointmentsPage';

export const metadata: Metadata = {
  title: 'Lịch khám của tôi | MedConnect',
  description: 'Theo dõi, tra cứu mã QR check-in và hủy lịch khám online thuận tiện',
};

function AppointmentsFallback() {
  return (
    <div className={`${publicContentWidth} py-8 animate-pulse space-y-6`}>
      <div className="h-8 bg-slate-200 rounded-xl w-64" />
      <div className="h-28 bg-slate-100 rounded-3xl" />
      <div className="space-y-4">
        <div className="h-44 bg-slate-100 rounded-3xl" />
        <div className="h-44 bg-slate-100 rounded-3xl" />
      </div>
    </div>
  );
}

export default function PatientAppointmentsRoute() {
  return (
    <PublicLayout background="muted">
        <Suspense fallback={<AppointmentsFallback />}>
          <PatientAppointmentsPage />
        </Suspense>
      </PublicLayout>
  );
}
