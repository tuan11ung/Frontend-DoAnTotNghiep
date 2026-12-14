'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, UserRound } from 'lucide-react';
import { usePatientNavigation, usePatientToken } from '@/src/features/auth/hooks/use-patient-navigation';
import { usePatientPortalProfiles } from '@/src/features/patient-profile/hooks/use-patient-portal-profiles';
import { PatientProfileGate, PatientProfilePicker } from '@/src/shared/components/PatientProfilePicker';
import { PageHeader } from '@/src/shared/components/layout/PageHeader';
import { BODY_TEXT, BUTTON_PRIMARY } from '@/src/shared/styles/public-typography';
import { PatientResultsContent } from './PatientResultsContent';
import { PatientPublishedResult } from './PatientPublishedResult';
import { resultsContentWidth, visitDetailWidth } from './components/patient-result-styles';
import { patientResultsHref } from './utils/result-format';

const PAGE_NAME = 'Lịch sử khám';

export function PatientResultsPage() {
  const auth = usePatientNavigation();
  const token = usePatientToken();
  if (!auth.isReady) {
    return <>
      <PageHeader tone="plain" accent title={PAGE_NAME} />
      <p role="status" className={`${resultsContentWidth} py-8 ${BODY_TEXT}`}>Đang kiểm tra phiên đăng nhập…</p>
    </>;
  }
  if (!token) {
    return <>
      <PageHeader tone="plain" accent title={PAGE_NAME} />
      <section className={`${resultsContentWidth} py-12 text-center`}>
        <p className={BODY_TEXT}>Đăng nhập để xem lịch sử khám của bạn và người thân.</p>
        <Link href="/patient/login" className={`mt-4 ${BUTTON_PRIMARY}`}>Đăng nhập</Link>
      </section>
    </>;
  }
  return <PatientResultsWorkspace key={token} />;
}

function PatientResultsWorkspace() {
  const params = useSearchParams();
  const router = useRouter();
  const encounterId = params.get('encounter');
  // view=services: link cũ tới danh sách dịch vụ cận lâm sàng, không còn là tab nhưng vẫn mở được.
  const tracking = params.get('view') === 'services';
  const isReport = params.has('service');
  const { selected, selector } = usePatientPortalProfiles(params.get('profile'));

  let profileId = params.get('profile');
  if (selector.selectedId) profileId = selector.selectedId;
  if (!profileId) profileId = 'self';

  const isList = encounterId === null && !isReport;
  const isVisitList = isList && !tracking;

  let title = 'Chi tiết lần khám';
  if (isReport) {
    title = 'Phiếu kết quả cận lâm sàng';
  } else if (tracking) {
    title = 'Dịch vụ cận lâm sàng';
  } else if (isVisitList) {
    title = PAGE_NAME;
  }

  let back: { label: string; href: string } | undefined;
  let description: string | undefined;
  if (!isVisitList) {
    back = { label: PAGE_NAME, href: patientResultsHref(profileId) };
  }
  if (!isList && selected) {
    description = selected.fullName;
  }

  // Trang chi tiết lần khám: tên hồ sơ cạnh tiêu đề, nút quay lại nằm ngay dưới thẻ nội dung.
  const isVisitDetail = !isList && !isReport && !tracking;
  let headerBack = back;
  let backButton: ReactNode = null;
  let titleBadge: ReactNode = null;
  // Tiêu đề, thẻ và nút quay lại chung một cột hẹp ở giữa để cùng một mép trái.
  let width = resultsContentWidth;
  if (isVisitDetail) {
    // Nút quay lại đặt dưới thẻ, thẳng mép trái với thẻ, thay cho link phía trên tiêu đề.
    headerBack = undefined;
    if (back) {
      backButton = <Link href={back.href} aria-label={`Quay lại ${back.label}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-bold text-navy transition-colors hover:border-navy hover:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy">
        <ArrowLeft aria-hidden="true" className="size-4" />Quay lại
      </Link>;
    }
    width = visitDetailWidth;
    if (description) {
      titleBadge = <p className="inline-flex min-w-0 items-center gap-1.5 rounded-lg border border-tint-border bg-tint px-3 py-1 text-sm font-semibold text-navy">
        <UserRound aria-hidden="true" className="size-4 shrink-0 text-primary" /><span className="sr-only">Hồ sơ: </span><span className="wrap-anywhere">{description}</span>
      </p>;
      description = undefined;
    }
  }

  let profilePicker: ReactNode = null;
  if (isList) {
    let view: 'services' | undefined;
    if (tracking) view = 'services';
    profilePicker = <PatientProfilePicker selection={selector}
      onChange={id => router.push(patientResultsHref(id, undefined, { view }))} />;
  }

  let encounterNumber: number | null = null;
  if (encounterId !== null) encounterNumber = Number(encounterId);

  let screen: ReactNode = null;
  if (selected && isReport) {
    screen = <PatientPublishedResult key={`${selected.id}:${params.get('service')}:${encounterId}`} profile={selected}
      serviceId={Number(params.get('service'))} encounterId={encounterNumber}
      tracking={tracking} profileScope={params.get('scope') === 'profile'} />;
  } else if (selected) {
    screen = <PatientResultsContent key={`${selected.id}:${encounterId}:${tracking}`} profile={selected} encounterId={encounterId} tracking={tracking} />;
  }

  return <>
    <PageHeader tone="plain" accent title={title} description={description} back={headerBack} actions={profilePicker}
      titleBadge={titleBadge} widthClassName={width} />
    <div className={`${width} space-y-5 py-6 sm:py-8`}>
      <PatientProfileGate selection={selector}>{screen}</PatientProfileGate>
      {backButton}
    </div>
  </>;
}
