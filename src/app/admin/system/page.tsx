import type { Metadata } from 'next';
import { SystemAdminPage as SystemAdminFeaturePage } from '@/src/features/system-admin/SystemAdminPage';

// This page resolves request-specific URL parameters before rendering its single UI tree.
export const instant = false;

export const metadata: Metadata = {
  title: 'Quản trị hệ thống | MedConnect',
  description: 'Trung tâm quản trị nền tảng MedConnect.',
};

type SystemPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function SystemAdminPage({ searchParams }: SystemPageProps) {
  await searchParams;
  return <SystemAdminFeaturePage />;
}
