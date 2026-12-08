'use client';
import Link from 'next/link';
import { useDoctorAccess } from '@/src/features/doctor-queue/hooks/use-doctor-access';
import { ReceptionWorkspace } from './ReceptionWorkspace';
import type { ReceptionSection } from './components/ReceptionSidebar';
import { ReceptionDataProvider } from './ReceptionDataProvider';

export function ReceptionPage({ section }: { section?: ReceptionSection }) {
  const auth = useDoctorAccess();
  if (auth.loading) return <ReceptionDataProvider><ReceptionWorkspace section={section} loading /></ReceptionDataProvider>;
  if (!auth.session?.roles.includes('RECEPTIONIST')) return <main className="space-y-4 p-10 text-center">
    <h1 className="text-xl font-bold">Không gian lễ tân</h1>
    <p>Vui lòng đăng nhập bằng tài khoản lễ tân.</p><Link href="/patient/login" className="block font-bold text-blue-700">Đăng nhập</Link>
  </main>;
  return <ReceptionDataProvider key={auth.owner}><ReceptionWorkspace section={section} /></ReceptionDataProvider>;
}
