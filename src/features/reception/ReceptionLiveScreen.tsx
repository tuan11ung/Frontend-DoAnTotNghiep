'use client';

import { House } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { ClinicalAccountMenu } from '@/src/shared/components/layout/ClinicalAccountMenu';
import { WorkspaceLayout } from '@/src/shared/components/layout/WorkspaceLayout';
import { ReceptionAppointments } from './components/ReceptionAppointments';
import { ReceptionAppointmentList } from './components/ReceptionAppointmentList';
import { ReceptionRegistration } from './components/ReceptionRegistration';
import { ReceptionBilling } from './components/ReceptionBilling';
import { ReceptionSidebar, RECEPTION_SECTIONS as sections, type ReceptionSection } from './components/ReceptionSidebar';
import './reception.css';

export function ReceptionLiveScreen({ section }: { section?: ReceptionSection }) {
  const params = useSearchParams();
  const requestedTab = section ?? params.get('tab');
  const tab: ReceptionSection = requestedTab === 'patients' ? 'registration' : sections.find(section => section.id === requestedTab)?.id ?? 'registration';
  const title = sections.find(section => section.id === tab)?.label ?? 'Đăng ký tại quầy';
  const isList = tab === 'appointments' || tab === 'checkout';
  const accountLinks = [{ href: '/', label: 'Trang chủ', Icon: House }];
  return <WorkspaceLayout workspace="Tiếp đón" section={title} className="reception-portal" contained={isList}
    sidebar={<ReceptionSidebar activeSection={tab} />}
    headerActions={<ClinicalAccountMenu additionalLinks={accountLinks} />}>
    {!isList && <>
      <h1 className="mb-2 text-2xl font-extrabold text-slate-900">{title}</h1>
      <p className="mb-6 text-sm text-slate-500">{tab === 'checkin' ? 'Tiếp nhận bệnh nhân đã đặt lịch khám trước.' : 'Quản lý tiếp nhận và hỗ trợ người bệnh tại cơ sở.'}</p>
    </>}
    {tab === 'registration' && <ReceptionRegistration lookupOnly={false} />}
    {tab === 'appointments' && <ReceptionAppointmentList />}
    {(tab === 'checkin' || tab === 'pending-specialty') && <ReceptionAppointments pending={tab === 'pending-specialty'} />}
    {tab === 'checkout' && <ReceptionBilling key={`${params.get('keyword') ?? ''}:${params.get('invoiceId') ?? ''}:${params.get('invoiceReference') ?? ''}`} />}
  </WorkspaceLayout>;
}
