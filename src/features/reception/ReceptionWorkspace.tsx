'use client';

import { useState } from 'react';
import { ToastMessage } from '@/src/shared/components/ToastMessage';
import { redirect, useSearchParams } from 'next/navigation';
import { ClinicalAccountMenu } from '@/src/shared/components/layout/ClinicalAccountMenu';
import { AdminListPanel } from '@/src/shared/components/admin-table/AdminListPanel';
import { WorkspaceLayout } from '@/src/shared/components/layout/WorkspaceLayout';
import { ReceptionAppointments } from './components/ReceptionAppointments';
import { ReceptionAppointmentDetailDialog } from './components/ReceptionAppointmentDetailDialog';
import { ReceptionAppointmentList } from './components/ReceptionAppointmentList';
import { ReceptionRegistration } from './components/ReceptionRegistration';
import { ReceptionBilling } from './components/ReceptionBilling';
import { ReceptionSidebar, RECEPTION_SECTIONS as sections, type ReceptionSection } from './components/ReceptionSidebar';
import './reception.css';

export function ReceptionWorkspace({ section, loading = false }: { section?: ReceptionSection; loading?: boolean }) {
  const [registrationForm, setRegistrationForm] = useState(false);
  const [bookingNotice, setBookingNotice] = useState('');
  // Mã lịch hẹn vừa đăng ký; khác rỗng thì mở modal chi tiết.
  const [bookedCode, setBookedCode] = useState('');
  const params = useSearchParams();
  const requestedTab = section ?? params.get('tab');
  if (requestedTab === 'checkin') {
    const query = new URLSearchParams(params.toString());
    query.delete('tab');
    query.set('checkin', '1');
    redirect('/reception/appointments?' + query);
  }
  const tab: ReceptionSection = requestedTab === 'pending-specialty' ? 'pending-specialty'
    : requestedTab === 'patients' ? 'registration' : sections.find(section => section.id === requestedTab)?.id ?? 'registration';
  const title = tab === 'pending-specialty' ? 'Phân chuyên khoa' : sections.find(section => section.id === tab)?.label ?? 'Tra cứu bệnh nhân';
  const isList = (tab === 'registration' && !registrationForm) || tab === 'appointments' || tab === 'checkout' || tab === 'pending-specialty';
  return <WorkspaceLayout workspace="Tiếp đón" section={title} className="reception-portal" contained={isList}
    sidebar={<ReceptionSidebar activeSection={tab} />}
    headerActions={<ClinicalAccountMenu />}>
    <ToastMessage message={bookingNotice} onDismiss={() => setBookingNotice('')} />
    {loading ? <AdminListPanel title={title} headingLevel="h1" compactHeaderBottom headerDivider={false}><div role="status" aria-busy="true" className="p-12 text-center mc-body text-slate-600">Đang kiểm tra phiên đăng nhập…</div></AdminListPanel> : <>
    {(tab === 'registration' || tab === 'create-patient') && <ReceptionRegistration key={tab} lookupOnly={false} createOnly={tab === 'create-patient'} onFormViewChange={setRegistrationForm} onBooked={(name, appointmentCode) => {
      setBookingNotice(`Đã đăng ký khám cho bệnh nhân ${name} thành công.`);
      setBookedCode(appointmentCode);
    }} />}
    {bookedCode !== '' && <ReceptionAppointmentDetailDialog key={bookedCode} code={bookedCode} onClosed={() => setBookedCode('')} />}
    {tab === 'pending-specialty' && <ReceptionAppointments pending={tab === 'pending-specialty'} />}
    {tab === 'appointments' && <ReceptionAppointmentList />}
    {tab === 'checkout' && <ReceptionBilling key={`${params.get('keyword') ?? ''}:${params.get('invoiceId') ?? ''}:${params.get('invoiceReference') ?? ''}`} />}
    </>}
  </WorkspaceLayout>;
}
