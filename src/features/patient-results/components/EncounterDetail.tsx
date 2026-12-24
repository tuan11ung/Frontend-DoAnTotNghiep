'use client';

import { useSearchParams } from 'next/navigation';
import { UnderlineTabs } from '@/src/shared/components/UnderlineTabs';
import { StatusBadge } from '@/src/shared/components/StatusBadge';
import type { ResultEncounter, ResultPatient, ResultDetailHref } from '../models/types/patient-results.types';
import { ClinicalServiceList } from './ClinicalServiceList';
import { availableEncounterText, formatResultDate, patientResultsHref } from '../utils/result-format';
import { EncounterBilling } from '@/src/features/patient-payments/components/EncounterBilling';
import { PatientEncounterPrescription, type LoadedPrescription } from './PatientEncounterPrescription';
import { PatientEncounterRecord } from './PatientEncounterRecord';
import { PatientClsOrders, type DoctorOrdersView } from './PatientClsOrders';
import type { OrderedService } from '@/src/features/technician-queue/technician-api.types';
import { encounterStatuses } from './patient-result-styles';

const tabs = [
  { id: 'overview', label: 'Tổng quan' }, { id: 'services', label: 'Dịch vụ' },
  { id: 'prescriptions', label: 'Đơn thuốc' }, { id: 'billing', label: 'Viện phí' },
];

/** Dữ liệu màn bác sĩ đã tải bằng API bác sĩ, truyền thẳng vào các tab. Dữ liệu demo không có. */
export interface DoctorVisitRecords {
  orders: OrderedService[];
  prescription: LoadedPrescription;
}

type EncounterDetailProps = { encounter: ResultEncounter; patient: ResultPatient } & (
  { mode?: 'patient'; href?: never; records?: never } |
  { mode: 'doctor'; href: ResultDetailHref; records?: DoctorVisitRecords }
);

export function EncounterDetail(props: EncounterDetailProps) {
  const { encounter, patient } = props;
  const params = useSearchParams();

  let displayMode = 'patient';
  let href: ResultDetailHref = options => patientResultsHref(patient.id, encounter.id, options);
  let visibleTabs = tabs;
  let records: DoctorVisitRecords | undefined;
  if (props.mode === 'doctor') {
    displayMode = 'doctor';
    href = props.href;
    records = props.records;
    // Bác sĩ không xem viện phí.
    visibleTabs = tabs.filter(item => item.id !== 'billing');
  }

  let tab = tabs[0].id;
  const requestedTab = visibleTabs.find(item => item.id === params.get('tab'));
  if (requestedTab) tab = requestedTab.id;

  const status = encounterStatuses[encounter.status];
  const formattedDate = formatResultDate(encounter.visitDate);

  let facility = availableEncounterText(encounter.facilityName);
  if (!facility) facility = 'Lần khám';

  let services = <div className="p-4 sm:px-6"><ClinicalServiceList encounter={encounter} initialGroup="ALL" initialStatus="ALL" href={href} /></div>;
  if (encounter.source === 'api') {
    let doctorView: DoctorOrdersView | undefined;
    if (records) {
      doctorView = { orders: records.orders, resultHref: serviceId => href({ tab: 'services', service: serviceId }) };
    }
    services = <PatientClsOrders key={encounter.id} patientId={Number(patient.id)} encounterId={Number(encounter.id)} doctorView={doctorView} />;
  }

  let prescription: LoadedPrescription | undefined;
  if (records) prescription = records.prescription;

  return <div data-shared-encounter-detail data-display-mode={displayMode}>
    {/* Header, tab và nội dung nằm chung một khung. */}
    <div className="overflow-clip rounded-lg border border-slate-300 bg-white shadow-sm">
    <header>
      <div className="min-w-0 p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <h2 className="min-w-0 wrap-anywhere text-lg leading-relaxed font-bold text-ink">{facility}</h2>
          <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
        </div>
        <p className="mt-1.5 text-sm font-medium text-ink-muted">Ngày khám: <span className="font-semibold text-ink tabular-nums">{formattedDate}</span></p>
      </div>
      <UnderlineTabs compact ariaLabel="Thông tin lần khám" className="border-y border-slate-200 px-4 sm:gap-6! sm:px-6 max-sm:justify-between max-sm:gap-2! max-sm:px-3 [&>a]:py-3.5" current={tab}
        items={visibleTabs.map(item => {
          let label = item.label;
          if (item.id === 'services') label = 'Cận lâm sàng';
          return { id: item.id, label, href: href({ tab: item.id }) };
        })} />
    </header>
    <div>
      {tab === 'overview' && <PatientEncounterRecord encounter={encounter} />}
      {tab === 'services' && services}
      {tab === 'prescriptions' && <PatientEncounterPrescription key={encounter.id} encounter={encounter} preloaded={prescription} />}
      {tab === 'billing' && <EncounterBilling key={encounter.id} profile={patient} encounterId={encounter.id} />}
    </div>
    </div>
  </div>;
}
