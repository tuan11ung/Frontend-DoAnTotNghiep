'use client';

import { useSearchParams } from 'next/navigation';
import { ClinicalAccountMenu } from '@/src/shared/components/layout/ClinicalAccountMenu';
import { AdminListPanel } from '@/src/shared/components/admin-table/AdminListPanel';
import { WorkspaceLayout } from '@/src/shared/components/layout/WorkspaceLayout';
import { ReceptionAppointments } from './components/ReceptionAppointments';
import { ReceptionAppointmentList } from './components/ReceptionAppointmentList';
import { ReceptionRegistration } from './components/ReceptionRegistration';
import { ReceptionBilling } from './components/ReceptionBilling';
import { ReceptionSidebar, RECEPTION_SECTIONS as sections, type ReceptionSection } from './components/ReceptionSidebar';
import './reception.css';

export function ReceptionLiveScreen({ section, loading = false }: { section?: ReceptionSection; loading?: boolean }) {
  const params = useSearchParams();
  const requestedTab = section ?? params.get('tab');
  const tab: ReceptionSection = requestedTab === 'patients' ? 'registration' : sections.find(section => section.id === requestedTab)?.id ?? 'registration';
  const title = sections.find(section => section.id === tab)?.label ?? 'Đăng ký tại quầy';
  const isList = tab === 'appointments' || tab === 'checkout' || tab === 'pending-specialty';
  return <WorkspaceLayout workspace="Tiếp đón" section={title} className="reception-portal" contained={isList}
    sidebar={<ReceptionSidebar activeSection={tab} />}
    headerActions={<ClinicalAccountMenu />}>
    {loading ? <AdminListPanel title={title} headingLevel="h1"><div role="status" aria-busy="true" className="p-12 text-center text-sm text-slate-600">Đang kiểm tra phiên đăng nhập…</div></AdminListPanel> : <>
    {tab === 'registration' && <ReceptionRegistration lookupOnly={false} />}
    {(tab === 'checkin' || tab === 'pending-specialty') && <ReceptionAppointments pending={tab === 'pending-specialty'} />}
    {tab === 'appointments' && <ReceptionAppointmentList />}
    {tab === 'checkout' && <ReceptionBilling key={`${params.get('keyword') ?? ''}:${params.get('invoiceId') ?? ''}:${params.get('invoiceReference') ?? ''}`} />}
    </>}
  </WorkspaceLayout>;
}
