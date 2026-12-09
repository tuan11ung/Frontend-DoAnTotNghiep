'use client';

import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { UnderlineTabs } from '@/src/shared/components/UnderlineTabs';
import { ChevronRight, HeartPulse, ShieldCheck, TriangleAlert, UserRound, Users } from 'lucide-react';
import { businessNow } from '@/src/shared/lib/business-time';
import { usePatientNavigation, usePatientToken } from '@/src/features/auth/hooks/use-patient-navigation';
import { FamilyProfilesPanel } from '@/src/features/patient-family/FamilyProfilesPanel';
import { useProfile } from './use-profile';
import { PersonalInfo } from './components/PersonalInfo';
import { HealthInfo } from './components/HealthInfo';
import { PasswordInfo } from './components/PasswordInfo';
import { primaryClass, secondaryClass } from './components/ProfileFields';
import { ACCENT_LABEL, BODY_SMALL, DATA_LABEL, DETAIL_TITLE, FIELD_HINT, PAGE_TITLE } from '@/src/shared/styles/public-typography';
import type { ProfileData } from './profile.types';

export function PatientProfilePage() {
  const auth = usePatientNavigation();
  const token = usePatientToken();
  if (!auth.isReady) return <LoadingProfile />;
  if (!token) return <div className="mx-auto max-w-xl px-4 py-20 text-center"><UserRound className="mx-auto mb-4 size-12 text-primary" /><h1 className={PAGE_TITLE}>Hồ sơ cá nhân</h1><p className="mb-6 mt-3 text-sm font-medium text-ink-muted">Đăng nhập để xem và quản lý hồ sơ của bạn.</p><Link href="/patient/login" className={primaryClass}>Đăng nhập</Link></div>;
  return <ProfileContent key={token} token={token} />;
}
function LoadingProfile() { return <div role="status" className={`${publicContentWidth} py-12 text-sm font-medium text-ink-muted`}>Đang tải hồ sơ cá nhân…</div>; }
const profileTabs = [
  { id: 'personal', label: 'Cá nhân', Icon: UserRound },
  { id: 'health', label: 'Sức khỏe', Icon: HeartPulse },
  { id: 'family', label: 'Gia đình', Icon: Users },
] as const;
type ProfileTab = typeof profileTabs[number]['id'];

function ProfileContent({ token }: { token: string }) {
  const requestedTab = useSearchParams().get('tab');
  let tab: ProfileTab = 'personal';
  for (const item of profileTabs) {
    if (item.id === requestedTab) tab = item.id;
  }
  const actions = useProfile(token);
  const { data, error, retry } = actions;
  const profileFeedback = error
    ? <div className="space-y-4 p-5 sm:p-6"><p role="alert" className="text-sm font-medium text-rose-600">{error}</p><div className="flex flex-wrap gap-2"><button type="button" onClick={retry} className={secondaryClass}>Thử lại</button><Link href="/patient/login" className={primaryClass}>Đăng nhập lại</Link></div></div>
    : <p role="status" className="p-5 text-sm font-medium text-ink-muted sm:p-6">Đang tải hồ sơ cá nhân…</p>;
  const tabItems = profileTabs.map(item => ({ id: item.id, label: item.label, icon: item.Icon, href: item.id === 'personal' ? '/patient/profile' : `/patient/profile?tab=${item.id}` }));
  return <div className={`${publicContentWidth} py-6 sm:py-8`}>
    <h1 className={`mb-7 ${PAGE_TITLE}`}>Hồ sơ cá nhân</h1>
    <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="space-y-4 lg:sticky lg:top-24">
        {data ? <PatientSummaryCard data={data} /> : <ProfileIdentitySkeleton />}
        <p className={`hidden gap-2 px-2 lg:flex ${FIELD_HINT}`}><ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />Thông tin này dành riêng cho chủ tài khoản. Hồ sơ người thân được quản lý trong mục Hồ sơ gia đình.</p>
      </aside>
      <section aria-label="Các phần hồ sơ" className="min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 pt-4 sm:px-6">
          <UnderlineTabs ariaLabel="Các phần hồ sơ" items={tabItems} current={tab} />
        </div>
        {tab === 'personal' && <div className="divide-y divide-slate-200">
          {data && !error ? <><PersonalInfo profile={data.profile} onSave={actions.savePersonal} /><PasswordInfo /></> : profileFeedback}
        </div>}
        {tab === 'health' && (data && !error ? <HealthInfo data={data} actions={actions} embedded /> : profileFeedback)}
        {tab === 'family' && <FamilyProfilesPanel token={token} />}
      </section>
    </div>
  </div>;
}

const genderLabels = { MALE: 'Nam', FEMALE: 'Nữ', OTHER: 'Khác' } as const;

function ageFromDob(dob: string) {
  const [year, month, day] = dob.split('-').map(Number);
  if (!year || !month || !day) return null;
  const today = businessNow();
  let age = today.getFullYear() - year;
  if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) age -= 1;
  return age >= 0 ? age : null;
}

/** Thẻ tóm tắt bệnh nhân: những thông tin cần soát nhanh trước khi đi khám. */
function PatientSummaryCard({ data }: { data: ProfileData }) {
  const { profile, allergies } = data;
  const initials = profile.fullName.trim().split(/\s+/).slice(-2).map(word => word[0]).join('');
  const age = ageFromDob(profile.dob);
  const facts = [genderLabels[profile.gender], age !== null ? `${age} tuổi` : null].filter(Boolean).join(', ');
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:p-6">
    <div className="flex items-center gap-4 lg:block lg:text-center">
      <div className="flex size-14 shrink-0 items-center justify-center rounded-full border-4 border-tint bg-tint-border text-lg font-bold text-primary lg:mx-auto lg:mb-4 lg:size-20 lg:text-2xl" aria-hidden="true">{initials}</div>
      <div className="min-w-0"><h2 className={`break-words ${DETAIL_TITLE}`}>{profile.fullName}</h2>{facts && <p className={`mt-1 ${BODY_SMALL}`}>{facts}</p>}</div>
    </div>
    <dl className="mt-4 border-t border-slate-200 pt-4">
      <dt className={DATA_LABEL}>Số thẻ BHYT</dt>
      <dd className={`mt-1 wrap-anywhere ${profile.insuranceNo ? 'text-base font-semibold text-ink tabular-nums' : BODY_SMALL}`}>{profile.insuranceNo || 'Chưa có BHYT'}</dd>
    </dl>
    <Link href="/patient/profile?tab=health" scroll={false} className={`mt-4 flex min-h-11 items-center gap-2 rounded-xl bg-tint px-3 py-2 transition-colors hover:bg-tint-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${ACCENT_LABEL}`}>
      {allergies.length ? <TriangleAlert aria-hidden="true" className="size-4 shrink-0" /> : <HeartPulse aria-hidden="true" className="size-4 shrink-0" />}
      <span className="flex-1">{allergies.length ? `${allergies.length} dị ứng đã khai báo` : 'Chưa khai báo dị ứng'}</span>
      <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
    </Link>
  </div>;
}

/** Giữ chỗ cho thẻ avatar để cột nội dung không bị giãn full-width khi chưa có dữ liệu. */
function ProfileIdentitySkeleton() {
  return <div aria-hidden="true" className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm motion-safe:animate-pulse lg:block lg:p-6">
    <div className="size-14 shrink-0 rounded-full bg-slate-100 lg:mx-auto lg:mb-4 lg:size-20" />
    <div className="min-w-0 flex-1 space-y-3 lg:flex lg:flex-col lg:items-center">
      <div className="h-5 w-40 max-w-full rounded bg-slate-100" />
      <div className="h-6 w-28 rounded-full bg-slate-100" />
    </div>
  </div>;
}
