'use client';

import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { UserRound } from 'lucide-react';
import { usePatientNavigation, usePatientToken } from '@/src/features/auth/hooks/use-patient-navigation';
import { FamilyProfilesPanel } from '@/src/features/patient-family/FamilyProfilesPanel';
import { useProfile } from './use-profile';
import { PersonalInfo } from './components/PersonalInfo';
import { HealthInfo } from './components/HealthInfo';
import { primaryClass, secondaryClass } from './components/ProfileFields';
import { PAGE_TITLE } from '@/src/shared/styles/public-typography';

export function PatientProfilePage() {
  const auth = usePatientNavigation();
  const token = usePatientToken();
  if (!auth.isReady) return <LoadingProfile />;
  if (!token) return <div className="mx-auto max-w-xl px-4 py-20 text-center"><UserRound className="mx-auto mb-4 size-12 text-primary" /><h1 className={PAGE_TITLE}>Hồ sơ cá nhân</h1><p className="mb-6 mt-3 text-sm font-medium text-ink-muted">Đăng nhập để xem và quản lý hồ sơ của bạn.</p><Link href="/patient/login" className={primaryClass}>Đăng nhập</Link></div>;
  return <ProfileContent key={token} token={token} />;
}
function LoadingProfile() { return <div role="status" className={`${publicContentWidth} py-12 text-sm font-medium text-ink-muted`}>Đang tải hồ sơ cá nhân…</div>; }

/**
 * Trang hồ sơ một màn hình (theo thiết kế Stitch "Hồ sơ cá nhân"):
 * cột trái là thẻ thông tin cá nhân, cột phải xếp dọc dị ứng, bệnh mạn tính, hồ sơ gia đình.
 */
function ProfileContent({ token }: { token: string }) {
  const actions = useProfile(token);
  const { data, error, retry } = actions;

  let personalColumn: ReactNode = <ProfileCardSkeleton />;
  let healthColumn: ReactNode = <ProfileCardSkeleton />;
  if (error) {
    const errorCard = <div className="space-y-4 rounded-lg border border-slate-300 bg-white p-5 shadow-card sm:p-6"><p role="alert" className="text-sm font-medium text-rose-600">{error}</p><div className="flex flex-wrap gap-2"><button type="button" onClick={retry} className={secondaryClass}>Thử lại</button><Link href="/patient/login" className={primaryClass}>Đăng nhập lại</Link></div></div>;
    personalColumn = errorCard;
    healthColumn = null;
  } else if (data) {
    personalColumn = <PersonalInfo profile={data.profile} onSave={actions.savePersonal} />;
    healthColumn = <HealthInfo data={data} actions={actions} />;
  }

  return <>
    <div className={`${publicContentWidth} py-6 sm:py-8`}>
      {/* Gạch đỏ dưới tiêu đề vẽ bằng ::after, theo Stitch. */}
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-ink sm:text-3xl after:mt-2 after:block after:h-1 after:w-28 after:rounded-full after:bg-danger after:content-['']">Hồ sơ cá nhân</h1>
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-4 lg:sticky lg:top-24">{personalColumn}</div>
        <div className="min-w-0 space-y-6 lg:col-span-8">
          {healthColumn}
          <FamilyProfilesPanel token={token} />
        </div>
      </div>
    </div>
  </>;
}

/** Giữ chỗ trong lúc tải để bố cục không bị nhảy khi dữ liệu về. */
function ProfileCardSkeleton() {
  return <div role="status" aria-label="Đang tải hồ sơ cá nhân" className="space-y-4 rounded-lg border border-slate-300 bg-white p-6 shadow-card motion-safe:animate-pulse">
    <div className="mx-auto size-24 rounded-full bg-slate-100" />
    <div className="mx-auto h-5 w-40 max-w-full rounded bg-slate-100" />
    <div className="h-4 w-full rounded bg-slate-100" />
    <div className="h-4 w-3/4 rounded bg-slate-100" />
  </div>;
}
