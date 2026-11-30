'use client';
import { WorkspaceLayout } from '@/src/shared/components/layout/WorkspaceLayout';
import { ReceptionDataProvider } from './ReceptionDataProvider';
import { ReceptionSidebar, type ReceptionSection } from './components/ReceptionSidebar';
export function ReceptionPendingScreen({ section = 'registration' }: { section?: ReceptionSection }) {
  return <ReceptionDataProvider><WorkspaceLayout workspace="Tiếp đón" section="Đang tải" sidebar={<ReceptionSidebar activeSection={section} />}>
    <section className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-600" role="status">Đang tải nội dung…</section>
  </WorkspaceLayout></ReceptionDataProvider>;
}
