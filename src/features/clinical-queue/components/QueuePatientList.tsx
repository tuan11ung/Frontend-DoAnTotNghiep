import { Clock3, SearchX, Users } from 'lucide-react';
import { CarePaymentBadge } from '@/src/shared/components/CarePaymentBadge';
import { ScrollableTable } from '@/src/shared/components/ScrollableTable';
import type { QueuePatient, QueueStatus } from '../types';
import { PatientIdentity } from './PatientIdentity';
import './queue-patient-list.css';

interface QueuePatientListProps {
  patients: QueuePatient[];
  nextId?: string;
  filtered: boolean;
  detailLabel: string;
  emptyTitle?: string;
  emptyDescription?: string;
  selectedId?: string;
  onSelect?: (patient: QueuePatient) => void;
  onResetFilters: () => void;
  layout?: 'table';
  filterKind?: 'search' | 'tag';
  statusLabels?: Record<QueueStatus, string>;
  onPresent?: (patient: QueuePatient) => void;
  pendingPresent?: ReadonlySet<string>;
}

export function QueuePatientList({ patients, nextId, filtered, detailLabel, emptyTitle, emptyDescription, selectedId, onSelect, onResetFilters, layout, filterKind, statusLabels, onPresent, pendingPresent }: QueuePatientListProps) {
  if (!patients.length) {
    if (layout === 'table') {
      const Icon = filterKind === 'search' ? SearchX : Users;
      return (
        <div className="flex flex-col items-center gap-2 px-4 py-8 text-center sm:py-10">
          <span className="grid size-11 place-items-center rounded-xl bg-slate-100 text-slate-600">
            <Icon aria-hidden="true" className="size-6" />
          </span>
          <h3 className="text-[15px] leading-snug font-semibold text-slate-800">
            {filtered ? filterKind === 'search' ? 'Không tìm thấy bệnh nhân phù hợp' : 'Không có bệnh nhân phù hợp với bộ lọc' : emptyTitle}
          </h3>
          {(filtered || emptyDescription) && <p className="max-w-sm text-[13px] leading-5 text-slate-600">
            {filtered ? filterKind === 'search' ? 'Thử nhập tên hoặc số thứ tự khác.' : 'Thử chọn nhãn khác hoặc xóa bộ lọc.' : emptyDescription}
          </p>}
          {filtered && <button className="min-h-10 rounded-lg px-3 text-sm font-bold text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600" onClick={onResetFilters} type="button">Xóa bộ lọc</button>}
        </div>
      );
    }
    return <div className="flex flex-col items-center px-6 py-16 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400"><SearchX aria-hidden="true" className="h-7 w-7" /></span><h3 className="mt-4 text-sm font-bold text-slate-800">{filtered ? 'Không tìm thấy bệnh nhân phù hợp' : emptyTitle || 'Chưa có bệnh nhân trong danh sách này'}</h3><p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">{filtered ? 'Thử tìm theo tên, số thứ tự hoặc chọn nhãn khác.' : emptyDescription || 'Bệnh nhân sẽ xuất hiện tại đây sau khi check-in.'}</p>{filtered && <button className="mt-4 rounded-lg px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600" onClick={onResetFilters} type="button">Xóa bộ lọc</button>}</div>;
  }

  if (layout === 'table') {
    return (
      <ScrollableTable label="Bảng bệnh nhân theo trạng thái đã chọn" stickyHeader stickyActions={Boolean(onPresent)} maxHeight="min(60dvh, 42rem)" className="rounded-b-2xl border-0">
        <table className="w-full table-fixed text-left text-sm max-sm:block">
          <caption className="sr-only">Bệnh nhân theo trạng thái đã chọn</caption>
          <thead className="bg-slate-50 text-slate-600 max-sm:sr-only">
            <tr>
              <th scope="col" className="w-20 px-4 py-3 font-semibold">STT</th>
              <th scope="col" className="w-[30%] px-3 py-3 font-semibold">Bệnh nhân</th>
              <th scope="col" className="w-[23%] px-3 py-3 font-semibold">Trạng thái</th>
              <th scope="col" className="w-28 px-3 py-3 font-semibold">Giờ check-in</th>
              <th scope="col" className="px-3 py-3 font-semibold">{detailLabel}</th>
              {onPresent && <th scope="col" className="w-28 px-3 py-3 font-semibold">Thao tác</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 max-sm:block">
            {patients.map(patient => {
              const next = patient.id === nextId;
              const selected = patient.id === selectedId;
              return (
                <tr key={patient.id}
                  className={`transition-colors hover:bg-slate-50 focus-within:bg-blue-50 max-sm:grid max-sm:grid-cols-[3.5rem_minmax(0,1fr)] max-sm:px-2 max-sm:py-2 ${selected ? 'bg-blue-50' : next ? 'bg-blue-50/60' : ''}`}>
                  <td className="px-4 py-3 align-top max-sm:px-2">
                    <strong className={`text-base font-extrabold tabular-nums [overflow-wrap:anywhere] ${next ? 'text-blue-800' : 'text-slate-900'}`}>{String(patient.number).padStart(3, '0')}</strong>
                    {next && <span className="block text-xs font-semibold text-blue-700">Tiếp theo</span>}
                  </td>
                  <td className="px-3 py-3 align-top wrap-anywhere"><PatientIdentity patient={patient} compact /></td>
                  <td className="space-y-1 px-3 py-3 align-top max-sm:col-start-2 max-sm:py-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-xs font-semibold text-slate-700">{patient.status === 'waiting' && patient.checkedIn === false ? 'Chưa đến khám' : statusLabels?.[patient.status]}</span>
                      <CarePaymentBadge status={patient.paymentStatus} />
                    </div>
                    {patient.checkedIn !== undefined && <p className="text-xs text-slate-600">{patient.checkedIn ? 'Đã check-in' : 'Chưa check-in'}{patient.missedTurn && patient.status === 'waiting' ? ' · Đã lỡ lượt' : ''}</p>}
                    {patient.clinicalProgress && <p className="text-xs text-slate-600">{patient.clinicalProgress}</p>}
                  </td>
                  <td className="px-3 py-3 align-top tabular-nums text-slate-700 max-sm:col-start-2 max-sm:py-1">
                    <span className="font-semibold sm:sr-only">Giờ check-in: </span>{patient.checkedIn && /^\d{2}:\d{2}$/.test(patient.checkIn) ? patient.checkIn : '-'}
                  </td>
                  <td className="px-3 py-3 align-top text-slate-700 wrap-anywhere max-sm:col-start-2 max-sm:pt-2">
                    <span className="font-semibold sm:sr-only">{detailLabel}: </span>{patient.detail}
                    {onSelect && <button type="button" aria-pressed={selected} aria-label={`Chọn ${patient.name} để tiếp tục chẩn đoán`}
                      onClick={() => onSelect(patient)}
                      className="mt-1 min-h-9 rounded-lg px-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-blue-700">
                      {selected ? 'Đã chọn' : 'Chọn lượt khám'}
                    </button>}
                  </td>
                  {onPresent && <td className="px-3 py-3 align-top max-sm:col-start-2 max-sm:py-1">
                    <button type="button" disabled={pendingPresent?.has(patient.id)} onClick={() => onPresent(patient)}
                      aria-label={`Xác nhận có mặt cho ${patient.name}`}
                      className="min-h-11 rounded-lg border border-blue-200 px-3 text-xs font-semibold text-blue-700 enabled:hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-700 disabled:opacity-60">
                      {pendingPresent?.has(patient.id) ? 'Đang xác nhận…' : 'Có mặt'}
                    </button>
                  </td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </ScrollableTable>
    );
  }

  return (
    <div>
      <div aria-hidden="true" className="hidden grid-cols-[52px_minmax(190px,1.5fr)_minmax(180px,1fr)_100px] items-center gap-4 border-y border-slate-100 bg-slate-50/80 px-6 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500 xl:grid">
        <span>STT</span><span>Bệnh nhân</span><span>{detailLabel}</span><span>Check-in</span>
      </div>
      <ul className="divide-y divide-slate-100">
        {patients.map((patient) => {
          const isNext = patient.id === nextId;
          const selected = patient.id === selectedId;
          const rowClass = `grid w-full grid-cols-[42px_minmax(0,1fr)] items-start gap-x-3 gap-y-3 px-4 py-5 text-left transition-colors sm:px-6 xl:grid-cols-[52px_minmax(190px,1.5fr)_minmax(180px,1fr)_100px] xl:items-center xl:gap-4 ${selected ? 'bg-emerald-50 shadow-[inset_4px_0_0_#059669] ring-1 ring-inset ring-emerald-200 [&_h3]:text-emerald-900' : isNext ? 'clinical-queue-next bg-medblue-100 shadow-[inset_4px_0_0_#1d4ed8] [&_h3]:font-extrabold [&_h3]:text-medblue-800' : 'hover:bg-slate-50/70'}`;
          const content = <>
              <div className="pt-0.5 xl:pt-0"><span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl text-sm font-extrabold tabular-nums ${isNext ? 'bg-blue-700 text-white shadow-sm' : 'bg-slate-100/80 text-slate-600'}`}>{String(patient.number).padStart(3, '0')}</span>{isNext && <span className="clinical-queue-next-badge mt-2 block rounded bg-medblue-600 py-1 text-center text-[9px] font-extrabold uppercase leading-3 text-white">Tiếp theo</span>}</div>
              <PatientIdentity patient={patient} />
              <p className="col-start-2 text-xs leading-5 text-slate-600 xl:col-start-auto"><span className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-400 xl:hidden">{detailLabel}</span>{patient.detail}</p>
              <div className="col-start-2 flex items-center gap-1.5 text-xs font-semibold tabular-nums text-slate-500 xl:col-start-auto"><Clock3 aria-hidden="true" className="h-3.5 w-3.5 text-slate-400" /><span className="sr-only">Check-in lúc </span>{patient.checkIn}</div>
            </>;
          return <li data-next={isNext || undefined} key={patient.id}>{onSelect ? <button aria-pressed={selected} className={`${rowClass} focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-600`} onClick={() => onSelect(patient)} type="button">{content}<span className="sr-only">{selected ? 'Đã chọn' : 'Chọn'} {patient.name}</span></button> : <div className={rowClass}>{content}</div>}</li>;
        })}
      </ul>
    </div>
  );
}
