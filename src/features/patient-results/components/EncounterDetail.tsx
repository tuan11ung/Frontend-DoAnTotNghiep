'use client';

import { useSearchParams } from 'next/navigation';
import { UnderlineTabs } from '@/src/shared/components/UnderlineTabs';
import { StatusBadge } from '@/src/shared/components/StatusBadge';
import type { ResultEncounter, ResultPatient, ResultDetailHref } from '../models/types/patient-results.types';
import { ClinicalServiceList } from './ClinicalServiceList';
import { EncounterOverview } from './EncounterOverview';
import { availableEncounterText, formatResultDate, formatResultTime, patientResultsHref } from '../utils/result-format';
import { EncounterBilling } from '@/src/features/patient-payments/components/EncounterBilling';
import { PatientEncounterPrescription, type LoadedPrescription } from './PatientEncounterPrescription';
import { PatientEncounterRecord } from './PatientEncounterRecord';
import { PatientClsOrders, type DoctorOrdersView } from './PatientClsOrders';
import type { OrderedService } from '@/src/features/technician-queue/technician-api.types';
import { encounterStatuses, resultPanel } from './patient-result-styles';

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

/** Giờ vào – ra ở header. Ra khác ngày vào thì ghi kèm ngày để không đọc nhầm. */
function visitTimes(record: ResultEncounter['record']): { label: string; value: string } | null {
  if (!record) return null;
  let admitted = '';
  if (record.admittedAt) admitted = formatResultTime(record.admittedAt);
  let discharged = '';
  if (record.dischargeDate) discharged = formatResultTime(record.dischargeDate);
  if (record.admittedAt && record.dischargeDate) {
    const dischargedOn = formatResultDate(record.dischargeDate);
    if (formatResultDate(record.admittedAt) !== dischargedOn) discharged = `${discharged} ${dischargedOn}`;
  }

  if (admitted && discharged) return { label: 'Vào – Ra', value: `${admitted} – ${discharged}` };
  if (admitted) return { label: 'Giờ vào', value: admitted };
  if (discharged) return { label: 'Giờ ra', value: discharged };
  return null;
}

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
  const overview = <EncounterOverview encounter={encounter} href={href} />;

  let facility = availableEncounterText(encounter.facilityName);
  if (!facility) facility = 'Lần khám';

  const times = visitTimes(encounter.record);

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
    {/* Header, tab và nội dung nằm chung một khung; header giữ nguyên chiều cao khi đổi tab. */}
    <div className={`${resultPanel} overflow-clip shadow-sm`}>
    <header>
      <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h2 className="min-w-0 wrap-anywhere text-lg leading-7 font-bold text-ink">{facility}</h2>
            <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
          </div>
          <p className="mt-1 text-base leading-6 font-medium text-ink-muted">Ngày khám: <span className="font-bold text-ink tabular-nums">{formattedDate}</span></p>
        </div>
        {times && <dl className="shrink-0 border-t border-slate-200 pt-3 sm:border-t-0 sm:pt-0 sm:text-right">
          <dt className="text-sm font-semibold text-ink-muted">{times.label}</dt>
          <dd className="text-base font-bold text-ink tabular-nums">{times.value}</dd>
        </dl>}
      </div>
      {/* Màn hẹp: chữ nhỏ hơn để đủ chỗ cho cả 4 tab. */}
      <UnderlineTabs compact={displayMode === 'doctor'} ariaLabel="Thông tin lần khám" className="border-y border-slate-200 px-4 pt-3 max-sm:justify-between max-sm:gap-2! max-sm:px-3 max-sm:[&>a]:text-sm sm:px-6" current={tab}
        items={visibleTabs.map(item => {
          let label = item.label;
          if (item.id === 'services') label = 'Cận lâm sàng';
          return { id: item.id, label, href: href({ tab: item.id }) };
        })} />
    </header>
    {/* Chiều cao tối thiểu để tab ít nội dung không làm trang co lại và nhảy vị trí. */}
    <div className="min-h-[60dvh]">
      {tab === 'overview' && <PatientEncounterRecord encounter={encounter} progress={overview} showAllergyRow={displayMode === 'patient'} />}
      {tab === 'services' && services}
      {tab === 'prescriptions' && <PatientEncounterPrescription key={encounter.id} encounter={encounter} preloaded={prescription} />}
      {tab === 'billing' && <EncounterBilling key={encounter.id} profile={patient} encounterId={encounter.id} />}
    </div>
    </div>
  </div>;
}
