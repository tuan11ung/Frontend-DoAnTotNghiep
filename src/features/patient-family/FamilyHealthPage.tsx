'use client';

import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import Link from 'next/link';
import { PageHeader } from '@/src/shared/components/layout/PageHeader';
import { BODY_SMALL } from '@/src/shared/styles/public-typography';
import { secondaryClass } from '@/src/features/patient-profile/components/ProfileFields';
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
  const { data, error, retry } = actions;

  let patientName: string | undefined;
  let content = <p role="status" className={BODY_SMALL}>Đang tải thông tin sức khỏe…</p>;
  if (error) {
    content = <div className="space-y-3"><p role="alert" className="text-base font-medium text-rose-700">{error}</p><button type="button" className={secondaryClass} onClick={retry}>Thử lại</button></div>;
  } else if (data) {
    patientName = data.profile.fullName;
    content = <><HealthInfo key={patientId} data={data} actions={actions} /><MedicalHistoryAccess patientId={patientId} /></>;
  }

  return <>
    <PageHeader title="Tiền sử & dị ứng" description={patientName} back={{ label: 'Hồ sơ gia đình', href: '/patient/profile#family' }} />
    <section className={`${publicContentWidth} space-y-5 py-6 sm:py-8`}>{content}</section>
  </>;
}
