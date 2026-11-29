'use client';

import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import Link from 'next/link';
import { PatientBreadcrumb } from '@/src/shared/components/layout/PatientBreadcrumb';
import { useParams } from 'next/navigation';
import { usePatientNavigation } from '@/src/features/auth/hooks/use-patient-navigation';
import { getStoredPatientToken } from '@/src/features/auth/utils/auth-storage';
import { useProfile } from '@/src/features/patient-profile/use-profile';
import { MedicalHistoryAccess } from '@/src/features/patient-profile/history-access/MedicalHistoryAccess';
import { HealthInfo } from '@/src/features/patient-profile/components/HealthInfo';

export function FamilyHealthPage() {
  const auth = usePatientNavigation();
  const { patientId } = useParams<{ patientId: string }>();
  const id = Number(patientId);
  if (!auth.isReady) return <p role="status" className={`${publicContentWidth} py-8`}>Đang kiểm tra phiên đăng nhập…</p>;
  if (!auth.isAuthenticated) return <div className={`${publicContentWidth} py-8`}><p>Đăng nhập để quản lý sức khỏe người thân.</p><Link href="/patient/login">Đăng nhập</Link></div>;
  if (!Number.isSafeInteger(id) || id <= 0) return <p role="alert" className={`${publicContentWidth} py-8`}>Hồ sơ không hợp lệ.</p>;
  const token = getStoredPatientToken();
  return <FamilyHealthContent key={`${token}:${id}`} token={token} patientId={id} />;
}

function FamilyHealthContent({ token, patientId }: { token: string | null; patientId: number }) {
  const actions = useProfile(token, patientId);
  return <>
    <PatientBreadcrumb current="Tiền sử & dị ứng" parent={{ label: 'Hồ sơ gia đình', href: '/patient/profile?tab=family' }} />
    <section className={`${publicContentWidth} space-y-5 py-8`}>
    <h1 className="text-2xl font-bold">Tiền sử & dị ứng{actions.data ? ` · ${actions.data.profile.fullName}` : ''}</h1>
    {actions.error ? <div role="alert"><p>{actions.error}</p><button type="button" onClick={actions.retry}>Thử lại</button></div>
      : actions.data ? <><HealthInfo key={patientId} data={actions.data} actions={actions} /><MedicalHistoryAccess patientId={patientId} /></> : <p role="status">Đang tải thông tin sức khỏe…</p>}
    </section>
  </>;
}
