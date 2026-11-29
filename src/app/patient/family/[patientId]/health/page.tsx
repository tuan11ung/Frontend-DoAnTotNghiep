import { PublicLayout } from '@/src/shared/components/layout/PublicLayout';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import { Suspense } from 'react';
import { FamilyHealthPage } from '@/src/features/patient-family/FamilyHealthPage';

export default function Page() {
  return <PublicLayout background="muted"><Suspense fallback={<p role="status" className={`${publicContentWidth} py-8 text-sm text-slate-500`}>Đang tải hồ sơ sức khỏe…</p>}><FamilyHealthPage /></Suspense></PublicLayout>;
}
