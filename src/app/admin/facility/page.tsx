import type { Metadata } from 'next';
import { FacilityAdminPage as FacilityAdminFeaturePage } from '@/src/features/facility-admin/FacilityAdminPage';

// This page resolves request-specific URL parameters before rendering its single UI tree.
export const instant = false;

export const metadata: Metadata = {
  title: 'Quản trị cơ sở y tế | MedConnect',
  description: 'Quản lý thông tin, cơ cấu chuyên môn, nhân sự và bảng giá của cơ sở y tế.',
};

export default async function FacilityAdminPage({ searchParams }: { searchParams: Promise<{ section?: string | string[] }> }) {
  const params = await searchParams;
  return <FacilityAdminFeaturePage sectionParam={typeof params.section === 'string' ? params.section : undefined} />;
}
