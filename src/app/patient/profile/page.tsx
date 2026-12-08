import { PublicLayout } from '@/src/shared/components/layout/PublicLayout';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PatientProfilePage } from '@/src/features/patient-profile/PatientProfilePage';

export const metadata: Metadata = { title: 'Hồ sơ cá nhân | MedConnect', description: 'Quản lý thông tin cá nhân, sức khỏe, mật khẩu và hồ sơ gia đình.' };

export default function PatientProfileRoute() {
  return <PublicLayout background="muted"><Suspense fallback={<div className={`${publicContentWidth} py-12 text-sm font-medium text-ink-muted`}>Đang tải hồ sơ…</div>}><PatientProfilePage /></Suspense></PublicLayout>;
}
