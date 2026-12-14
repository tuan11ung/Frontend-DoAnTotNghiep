'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, ClipboardList, FileClock, MapPin, ShieldCheck } from 'lucide-react';
import { UnderlineTabs } from '@/src/shared/components/UnderlineTabs';
import { StatusBadge } from '@/src/shared/components/StatusBadge';
import type { ResultEncounter, ResultPatient, ResultDetailHref } from '../models/types/patient-results.types';
import { ClinicalServiceList } from './ClinicalServiceList';
import { EncounterCard } from './EncounterCard';
import { EncounterOverview } from './EncounterOverview';
import { availableEncounterText, formatResultDate, patientResultsHref } from '../utils/result-format';
import { EncounterBilling } from '@/src/features/patient-payments/components/EncounterBilling';
import { EncounterPrescription, EncounterRecordSections } from './EncounterRecordSections';
import { PatientEncounterPrescription } from './PatientEncounterPrescription';
import { PatientEncounterRecord } from './PatientEncounterRecord';
import { VisitDateTile } from './VisitDateTile';
import { EncounterAiQuestion } from './EncounterAiQuestion';
import { PatientClsOrders } from './PatientClsOrders';
import { encounterStatuses, resultPanel, resultSecondary } from './patient-result-styles';

const tabs = [
  { id: 'overview', label: 'Tổng quan' }, { id: 'services', label: 'Dịch vụ' },
  { id: 'prescriptions', label: 'Đơn thuốc' }, { id: 'billing', label: 'Viện phí' },
];

type EncounterDetailProps = { encounter: ResultEncounter; patient: ResultPatient } & ({ mode?: 'patient'; navigation?: never } | { mode: 'doctor'; navigation: { backHref: string; href: ResultDetailHref } });
export function EncounterDetail(props: EncounterDetailProps) {
  const { encounter, patient } = props;
  const doctor = props.mode === 'doctor';
  const href: ResultDetailHref = doctor ? props.navigation.href : options => patientResultsHref(patient.id, encounter.id, options);
  const backHref = doctor ? props.navigation.backHref : patientResultsHref(patient.id);
  const params = useSearchParams();
  const visibleTabs = doctor ? tabs.filter(item => item.id !== 'billing') : tabs;
  const tab = visibleTabs.find((item) => item.id === params.get('tab')) || tabs[0];
  const group = params.get('group') || 'ALL';
  const status = params.get('status') || 'ALL';

  if (!doctor) return <PatientEncounterDetail encounter={encounter} patient={patient} tab={tab.id} href={href} />;

  return <div data-shared-encounter-detail data-display-mode={doctor ? 'doctor' : 'patient'}>
    <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center gap-3 px-3 py-4 sm:px-5"><Link href={backHref} aria-label={doctor ? "Quay lại màn Khám bệnh" : "Về danh sách ca khám"} className="rounded-lg p-1.5 text-slate-500 hover:bg-tint hover:text-primary-pressed"><ArrowLeft className="size-5" /></Link><div><h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">{doctor ? "Chi tiết phiên khám cũ" : "Thông tin đợt khám"}</h1><p className="mt-0.5 text-[10px] text-slate-500 sm:text-xs">{doctor && <>{encounter.code} · </>}{tab.label}</p></div></div>
      <nav aria-label="Thông tin đợt khám" className={`grid px-2 ${doctor ? "grid-cols-3" : "grid-cols-4"}`}>{visibleTabs.map((item) => <Link key={item.id} href={href({ tab: item.id })} aria-current={tab.id === item.id ? 'page' : undefined} className={`border-b-[3px] px-1 py-3 text-center text-xs font-semibold transition-colors sm:text-sm ${tab.id === item.id ? 'border-primary bg-tint/60 text-primary' : 'border-transparent text-slate-500 hover:bg-slate-50 hover:text-primary-pressed'}`}>{item.label}</Link>)}</nav>
    </div>
    <div className="mb-5"><EncounterAiQuestion key={encounter.id} encounter={encounter}/></div>
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="min-w-0 space-y-5">
        {tab.id !== 'services' && <EncounterCard encounter={encounter} patient={patient} detail />}
        {tab.id === 'overview' && <><EncounterRecordSections encounter={encounter} /><EncounterOverview encounter={encounter} href={href} /></>}
        {tab.id === 'services' && <ClinicalServiceList key={`${encounter.id}:${group}:${status}`} encounter={encounter} initialGroup={group} initialStatus={status} href={href} />}
        {tab.id === 'prescriptions' && <EncounterPrescription encounter={encounter} />}
      </div>
      <aside className="hidden space-y-4 lg:block">
        <section className="rounded-2xl border border-slate-200 bg-white p-5"><div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-800"><ClipboardList className="size-4 text-primary" />Thông tin tiếp đón</div>{doctor && <p className="text-xs font-semibold text-primary-pressed">{patient.name}</p>}<p className="mt-2 text-xs leading-relaxed text-slate-500">{encounter.facilityName}<br />{encounter.specialty}</p>{doctor && <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-slate-500"><MapPin className="mt-0.5 size-3.5 shrink-0" />{encounter.roomName}</p>}<p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">Bác sĩ chỉ định<br /><strong className="mt-1 inline-block text-slate-700">{encounter.doctorName}</strong></p></section>
        <div className="rounded-2xl border border-slate-200 bg-tint/70 p-5"><FileClock className="mb-3 size-5 text-primary" /><h2 className="text-sm font-bold text-navy">Theo dõi từng chỉ định</h2><p className="mt-2 text-xs leading-relaxed text-navy/70">Các nhóm dịch vụ chỉ chứa chỉ định của ca khám đang xem. Mở từng nhóm để kiểm tra trạng thái và phiếu kết quả.</p></div>
        <p className="flex items-start gap-2 px-1 text-[11px] leading-relaxed text-slate-400"><ShieldCheck className="mt-0.5 size-4 shrink-0" />Thông tin theo đúng hồ sơ người bệnh đã chọn.</p>
      </aside>
    </div>
  </div>;
}

function PatientEncounterDetail({ encounter, patient, tab, href }: {
  encounter: ResultEncounter; patient: ResultPatient; tab: string; href: ResultDetailHref;
}) {
  const status = encounterStatuses[encounter.status];
  const formattedDate = formatResultDate(encounter.visitDate);
  const overview = <EncounterOverview encounter={encounter} href={href} compact />;

  let facility = availableEncounterText(encounter.facilityName);
  if (!facility) facility = 'Lần khám';

  const facts: [label: string, value: string | undefined][] = [
    ['Bác sĩ', availableEncounterText(encounter.doctorName)],
    ['Chuyên khoa', availableEncounterText(encounter.specialty)],
  ];

  // Chỉ gợi ý hỏi trợ lý khi đã có chẩn đoán hoặc kết luận để hỏi.
  let assistant: ReactNode = null;
  const record = encounter.record;
  if (record && ((record.diagnoses && record.diagnoses.length > 0) || record.conclusion)) {
    assistant = <EncounterAiQuestion key={encounter.id} encounter={encounter} className={`${resultSecondary} w-full`} />;
  }

  return <div data-shared-encounter-detail data-display-mode="patient">
    {/* Header, tab và nội dung nằm chung một khung; header giữ nguyên chiều cao khi đổi tab. */}
    <div className={`${resultPanel} overflow-clip shadow-sm`}>
    <header>
      <div className="flex items-start gap-4 px-4 py-4 sm:gap-6 sm:px-6 sm:py-5">
        <VisitDateTile isoDate={encounter.visitDate} formattedDate={formattedDate} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h2 className="min-w-0 wrap-anywhere text-xl leading-7 font-bold text-ink">{facility}</h2>
            <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
          </div>
          <div aria-hidden="true" className="mt-1 h-px w-48 max-w-full rounded-full bg-danger" />
          <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-1">
            {facts.map(([label, value]) => {
              // Cơ sở chưa cung cấp thì bỏ hẳn mục đó.
              if (!value) return null;
              return <div key={label} className="flex min-w-0 flex-wrap gap-x-2 text-base leading-6 font-medium">
                <dt className="text-ink-muted">{label}</dt>
                <dd className="wrap-anywhere text-ink">{value}</dd>
              </div>;
            })}
          </dl>
        </div>
      </div>
      {/* Màn hẹp: chữ nhỏ hơn và ẩn số đếm để đủ chỗ cho cả 4 tab. */}
      <UnderlineTabs ariaLabel="Thông tin lần khám" className="border-y border-slate-200 px-4 pt-3 max-sm:justify-between max-sm:gap-2! max-sm:px-3 max-sm:[&>a]:text-sm max-sm:[&_span]:hidden sm:px-6" current={tab}
        items={tabs.map(item => {
          let label = item.label;
          let count: number | undefined;
          if (item.id === 'services') {
            label = 'Cận lâm sàng';
            if (encounter.services.length > 0) count = encounter.services.length;
          }
          return { id: item.id, label, count, href: href({ tab: item.id }) };
        })} />
    </header>
    {/* Chiều cao tối thiểu để tab ít nội dung không làm trang co lại và nhảy vị trí. */}
    <div className="min-h-[60dvh]">
      {tab === 'overview' && <PatientEncounterRecord encounter={encounter} progress={overview} assistant={assistant} />}
      {tab === 'services' && (encounter.source === 'api'
        ? <PatientClsOrders key={encounter.id} patientId={Number(patient.id)} encounterId={Number(encounter.id)} />
        : <div className="p-4 sm:px-6"><ClinicalServiceList encounter={encounter} initialGroup="ALL" initialStatus="ALL" href={href} /></div>)}
      {tab === 'prescriptions' && <PatientEncounterPrescription key={encounter.id} encounter={encounter} />}
      {tab === 'billing' && <EncounterBilling key={encounter.id} profile={patient} encounterId={encounter.id} />}
    </div>
    </div>
  </div>;
}
