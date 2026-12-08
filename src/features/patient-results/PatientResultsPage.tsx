'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ClipboardList, FlaskConical } from 'lucide-react';
import { usePatientNavigation, usePatientToken } from '@/src/features/auth/hooks/use-patient-navigation';
import { usePatientPortalProfiles } from '@/src/features/patient-profile/hooks/use-patient-portal-profiles';
import { PatientPanel } from '@/src/shared/components/PatientPanel';
import { UnderlineTabs } from '@/src/shared/components/UnderlineTabs';
import { PatientBreadcrumb } from '@/src/shared/components/layout/PatientBreadcrumb';
import { PatientResultsContent } from './PatientResultsContent';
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
    { id: 'encounters', label: 'Lần khám', href: historyHref, icon: ClipboardList },
    { id: 'services', label: 'Dịch vụ cận lâm sàng', href: patientResultsHref(profileId, undefined, { view: 'services' }), icon: FlaskConical },
  ];

  const screen = selected && (isReport
    ? <PatientPublishedResult key={`${selected.id}:${params.get('service')}:${encounterId}`} profile={selected}
        serviceId={Number(params.get('service'))} encounterId={encounterId === null ? null : Number(encounterId)}
        tracking={tracking} profileScope={params.get('scope') === 'profile'} />
    : <PatientResultsContent key={`${selected.id}:${encounterId}:${tracking}`} profile={selected} encounterId={encounterId} tracking={tracking} />);

  if (isOverview) return <div className="min-h-[65vh]">
    <div className={`${resultsContentWidth} space-y-5 py-6 sm:py-8`}>
      <h1 className={`${resultTitle} print:hidden`}>{title}</h1>
      <PatientPanel label="Kết quả khám bệnh"
        tabs={<UnderlineTabs ariaLabel="Khu vực kết quả khám" items={views} current={tracking ? 'services' : 'encounters'} />}
        profiles={{ ...selector, onChange: id => router.push(patientResultsHref(id, undefined, { view: switchToServices ? 'services' : undefined })) }}>
        {selected ? screen : <p role="status" className="py-6 text-sm text-slate-600">Chưa có hồ sơ được cấp quyền truy cập.</p>}
      </PatientPanel>
    </div>
  </div>;

  return <div className="min-h-[65vh]">
    <PatientBreadcrumb contentWidth={resultsContentWidth} parent={{ label: 'Kết quả khám bệnh', href: historyHref }} />
    <div className={`${resultsContentWidth} space-y-5 py-5 sm:py-6`}>
      <h1 className={`${resultTitle} print:hidden`}>{title}</h1>
      {!selected && (selector.error
        ? <div className="flex flex-wrap items-center gap-3 text-sm text-rose-800" role="alert">
          {selector.error}
          {selector.onRetry && <button type="button" onClick={selector.onRetry} className={resultSecondary}>Thử lại</button>}
        </div>
        : <p role="status" className="text-sm text-slate-600">
          {selector.loading ? 'Đang tải hồ sơ…' : 'Chưa có hồ sơ được cấp quyền truy cập.'}
        </p>)}
      {screen}
    </div>
  </div>;
}
