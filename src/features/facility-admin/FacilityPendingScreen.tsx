'use client';
import { useState } from 'react';
import { clearStoredAuthSession } from '@/src/features/auth/auth-storage';
import { useRouter } from 'next/navigation';
import { WorkspaceLayout } from '@/src/shared/components/layout/WorkspaceLayout';
import { AdminSidebar } from './components/AdminSidebar';
import { INITIAL_FACILITY } from './data/facility-admin-data';
export function FacilityPendingScreen() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  return <WorkspaceLayout workspace="Quản trị cơ sở" section="Đang tải" sidebar={<AdminSidebar activeSection="overview" facility={INITIAL_FACILITY} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} onOpenMobile={() => setMobileOpen(true)} onLogout={() => { clearStoredAuthSession(); router.push('/patient/login'); }} onSelect={section => router.push(section === 'work-schedules' ? '/admin/facility/work-schedules' : `/admin/facility?section=${section}`)} />}>
    <section className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-600" role="status">Đang tải nội dung…</section>
  </WorkspaceLayout>;
}
