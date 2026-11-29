'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ClipboardList, FlaskConical } from 'lucide-react';
import { usePatientNavigation, usePatientToken } from '@/src/features/auth/hooks/use-patient-navigation';
import { usePatientPortalProfiles } from '@/src/features/patient-profile/hooks/use-patient-portal-profiles';
import { PatientProfileSelector } from '@/src/shared/components/PatientProfileSelector';
import { PatientBreadcrumb } from '@/src/shared/components/layout/PatientBreadcrumb';
import { PatientResultsScreen } from './PatientResultsScreen';
import { PatientPublishedResult } from './PatientPublishedResult';
import { resultPrimary, resultSecondary, resultTitle, resultsContentWidth } from './components/patient-result-styles';
import { patientResultsHref } from './utils/result-format';

export function PatientResultsPage() {
  const auth = usePatientNavigation();
  const token = usePatientToken();
  if (!auth.isReady) return <p role="status" className={`${resultsContentWidth} py-8 text-sm text-slate-600`}>Đang kiểm tra phiên đăng nhập…</p>;
  if (!token) return <section className={`${resultsContentWidth} space-y-4 py-8`}>
    <h1 className={resultTitle}>Kết quả khám bệnh</h1>
    <p className="text-sm text-slate-600">Đăng nhập để xem kết quả khám của bạn và người thân.</p>
    <Link href="/patient/login" className={resultPrimary}>Đăng nhập</Link>
  </section>;
  return <PatientResultsWorkspace key={token} />;
}

function PatientResultsWorkspace() {
  const params = useSearchParams();
  const router = useRouter();
  const encounterId = params.get('encounter');
  const tracking = params.get('view') === 'services';
  const switchToServices = tracking || params.get('tab') === 'services';
  const isReport = params.has('service');
  const { selected, selector } = usePatientPortalProfiles(params.get('profile'));
  const { selectedId } = selector;

  const isOverview = encounterId === null && !isReport;
  const title = isReport ? 'Phiếu kết quả cận lâm sàng'
    : isOverview ? 'Kết quả khám bệnh' : tracking ? 'Dịch vụ cận lâm sàng' : 'Chi tiết lần khám';
  const profileId = selectedId ?? params.get('profile') ?? 'self';
  const historyHref = patientResultsHref(profileId);
  const views = [
    { label: 'Lần khám', href: historyHref, icon: ClipboardList, current: !tracking },
    { label: 'Dịch vụ cận lâm sàng', href: patientResultsHref(profileId, undefined, { view: 'services' }), icon: FlaskConical, current: tracking },
  ];

  return <div className="min-h-[65vh]">
    <PatientBreadcrumb current={title} contentWidth={resultsContentWidth}
      parent={!isOverview ? { label: 'Kết quả khám bệnh', href: historyHref } : undefined} />
    <div className={`${resultsContentWidth} space-y-5 py-5 sm:py-6`}>
      <div className="print:hidden">
        <h1 className={`${resultTitle} sm:text-4xl`}>{title}</h1>
      </div>
      {isOverview && <div className="space-y-4 print:hidden">
        <PatientProfileSelector {...selector} compact
          onChange={id => router.push(patientResultsHref(id, undefined, { view: switchToServices ? 'services' : undefined }))} />
        {selectedId && <nav aria-label="Khu vực kết quả khám" className="flex flex-wrap items-stretch gap-x-4 border-b border-slate-200 sm:gap-x-6">
          {views.map(({ label, href, icon: Icon, current }) => <Link
            key={label} href={href} scroll={false} aria-current={current ? 'page' : undefined}
            className={`flex min-h-11 items-center gap-1.5 border-b-2 px-0.5 py-2 text-sm focus-visible:outline-2 focus-visible:outline-blue-600 ${current ? 'border-blue-700 font-semibold text-blue-700' : 'border-transparent font-medium text-slate-600 hover:text-blue-800'}`}>
            <Icon aria-hidden="true" className="size-4 shrink-0" />
            {label}
          </Link>)}
        </nav>}
      </div>}
      {!isOverview && !selected && (selector.error
        ? <div className="flex flex-wrap items-center gap-3 text-sm text-rose-800" role="alert">
          {selector.error}
          {selector.onRetry && <button type="button" onClick={selector.onRetry} className={resultSecondary}>Thử lại</button>}
        </div>
        : <p role="status" className="text-sm text-slate-600">
          {selector.loading ? 'Đang tải hồ sơ…' : 'Chưa có hồ sơ được cấp quyền truy cập.'}
        </p>)}
      {selected && (isReport
        ? <PatientPublishedResult key={`${selected.id}:${params.get('service')}:${encounterId}`} profile={selected}
            serviceId={Number(params.get('service'))} encounterId={encounterId === null ? null : Number(encounterId)}
            tracking={tracking} profileScope={params.get('scope') === 'profile'} />
        : <PatientResultsScreen key={`${selected.id}:${encounterId}:${tracking}`} profile={selected} encounterId={encounterId} tracking={tracking} />)}
    </div>
  </div>;
}
