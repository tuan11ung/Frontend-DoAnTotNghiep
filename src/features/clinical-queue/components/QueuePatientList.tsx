import { CheckCircle2, Clock3, Megaphone, SearchX, Stethoscope, UserCheck, Users } from 'lucide-react';
import { AdminTableAction } from '@/src/shared/components/admin-table/AdminTableAction';
import { ScrollableTable } from '@/src/shared/components/ScrollableTable';
import { StatusBadge, type StatusBadgeTone } from '@/src/shared/components/StatusBadge';
import type { QueuePatient, QueueStatus } from '../types';
import { PatientIdentity } from './PatientIdentity';
import './queue-patient-list.css';

function queueStatusTone(patient: QueuePatient): StatusBadgeTone {
  if (patient.status === 'waiting') return patient.checkedIn === false ? 'neutral' : 'info';
  if (patient.status === 'return-ready') return 'checkedIn';
  if (patient.status === 'awaiting-results') return 'warning';
  if (patient.status === 'in-room') return 'activeCare';
  if (patient.status === 'completed') return 'success';
  return 'neutral';
}

function waitingActionTooltip(patient: QueuePatient, isNext: boolean, callBlockedReason?: string) {
  if (isNext && callBlockedReason) return callBlockedReason;
  if (isNext) return 'Đang chờ gọi bệnh nhân này vào khám.';
  if (patient.checkedIn === false) return 'Chưa thể thao tác: bệnh nhân chưa hoàn tất check-in.';
  if (patient.paymentStatus && patient.paymentStatus !== 'PAID') return 'Chưa thể thao tác: bệnh nhân chưa hoàn tất thanh toán.';
  return 'Chưa đến lượt gọi khám theo thứ tự hàng chờ.';
}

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
  onCallNext?: () => void;
  calling?: boolean;
  callBlockedReason?: string;
  onResumeReturn?: (patient: QueuePatient) => void;
  canResumeReturn?: boolean;
  resumingReturnId?: string;
  resumeBlockedReason?: string;
  onPresent?: (patient: QueuePatient) => void;
  pendingPresent?: ReadonlySet<string>;
}

export function QueuePatientList({ patients, nextId, filtered, detailLabel, emptyTitle, emptyDescription, selectedId, onSelect, onResetFilters, layout, filterKind, statusLabels, onCallNext, calling = false, callBlockedReason, onResumeReturn, canResumeReturn = true, resumingReturnId, resumeBlockedReason, onPresent, pendingPresent }: QueuePatientListProps) {
  if (!patients.length) {
    if (layout === 'table') {
      const Icon = filterKind === 'search' ? SearchX : Users;
      return (
        <div className="flex min-h-64 flex-col items-center justify-center gap-2 px-5 py-8 text-center sm:px-6 lg:min-h-[26rem]">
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
      <div className="flex min-h-0 min-w-0 flex-1 flex-col px-5 pb-5 sm:px-6">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden border border-slate-200">
          <ScrollableTable label="Bảng bệnh nhân theo trạng thái đã chọn" stickyHeader stickyActions maxHeight="min(55dvh, 36rem)" className="min-h-64 lg:min-h-[26rem]">
            <table className="w-full table-fixed text-left text-sm sm:min-w-[820px] max-sm:block">
              <caption className="sr-only">Bệnh nhân theo trạng thái đã chọn</caption>
              <thead className="text-xs text-slate-600 max-sm:sr-only">
                <tr>
                  <th scope="col" className="w-20 whitespace-nowrap px-4 py-3 font-semibold">STT</th>
                  <th scope="col" className="w-[25%] px-3 py-3 font-semibold">Bệnh nhân</th>
                  <th scope="col" className="w-28 whitespace-nowrap px-3 py-3 font-semibold">Năm sinh</th>
                  <th scope="col" className="w-44 whitespace-nowrap px-3 py-3 font-semibold">Trạng thái</th>
                  <th scope="col" className="w-32 whitespace-nowrap px-3 py-3 font-semibold">Giờ check-in</th>
                  <th scope="col" className="px-3 py-3 font-semibold">{detailLabel}</th>
                  <th scope="col" className="w-24 whitespace-nowrap px-2 py-3 text-center font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 border-b border-slate-100 max-sm:block max-sm:border-b-0">
                {patients.map(patient => {
                  const next = patient.id === nextId;
                  const selected = patient.id === selectedId;
                  const statusLabel = patient.status === 'waiting' && patient.checkedIn === false
                    ? 'Chưa đến khám'
                    : (statusLabels?.[patient.status] ?? patient.status);
                  return (
                    <tr key={patient.id}
                      className={`transition-colors hover:bg-slate-50 focus-within:bg-blue-50 max-sm:grid max-sm:grid-cols-[3.5rem_minmax(0,1fr)] max-sm:px-2 max-sm:py-2 ${selected ? 'bg-blue-50' : next ? 'bg-blue-50/60' : ''}`}>
                      <td className="px-4 py-3.5 align-top max-sm:px-2 sm:align-middle">
                        <strong className={`text-base font-extrabold tabular-nums [overflow-wrap:anywhere] ${next ? 'text-blue-800' : 'text-slate-900'}`}>{String(patient.number).padStart(3, '0')}</strong>
                        {next && <span className="block text-xs font-semibold text-blue-700">Tiếp theo</span>}
                      </td>
                      <td className="px-3 py-3.5 align-top wrap-anywhere sm:align-middle"><PatientIdentity patient={patient} compact hideBirthYear /></td>
                      <td className="px-3 py-3.5 align-top tabular-nums text-slate-700 max-sm:col-start-2 max-sm:py-1 sm:align-middle">
                        <span className="font-semibold sm:sr-only">Năm sinh: </span>{patient.birthYear ?? '-'}
                      </td>
                      <td className="px-3 py-3.5 align-top max-sm:col-start-2 max-sm:py-1 sm:align-middle">
                        <StatusBadge tone={queueStatusTone(patient)}>{statusLabel}</StatusBadge>
                        {patient.status === 'return-ready' && patient.clinicalProgress && <p className="mt-1 text-xs text-slate-600">{patient.clinicalProgress}</p>}
                      </td>
                      <td className="px-3 py-3.5 align-top tabular-nums text-slate-700 max-sm:col-start-2 max-sm:py-1 sm:align-middle">
                        <span className="font-semibold sm:sr-only">Giờ check-in: </span>{patient.checkedIn && /^\d{2}:\d{2}$/.test(patient.checkIn) ? patient.checkIn : '-'}
                      </td>
                      <td className="px-3 py-3.5 align-top text-slate-700 wrap-anywhere max-sm:col-start-2 max-sm:pt-2 sm:align-middle">
                        <span className="font-semibold sm:sr-only">{detailLabel}: </span>{patient.detail}
                      </td>
                      <td className="px-3 py-3.5 text-center align-top max-sm:col-start-2 max-sm:py-1 max-sm:text-left sm:align-middle">
                        {onPresent ? (
                          <AdminTableAction
                            label={`Xác nhận có mặt cho ${patient.name}`}
                            tooltip={pendingPresent?.has(patient.id) ? 'Đang xác nhận có mặt…' : 'Xác nhận bệnh nhân có mặt'}
                            icon={<UserCheck />}
                            tone="primary"
                            disabled={pendingPresent?.has(patient.id)}
                            onClick={() => onPresent(patient)}
                          />
                        ) : onResumeReturn ? (
                          canResumeReturn ? (
                            <AdminTableAction
                              label={`Tiếp tục chẩn đoán cho ${patient.name}`}
                              tooltip="Vào trang khám bệnh để tiếp tục chẩn đoán"
                              icon={<Stethoscope />}
                              tone="primary"
                              onClick={() => onResumeReturn(patient)}
                            />
                          ) : (
                            <AdminTableAction
                              label={`Chưa thể tiếp tục chẩn đoán cho ${patient.name}`}
                              tooltip={resumingReturnId === patient.id ? 'Đang mở trang khám bệnh…' : (resumeBlockedReason || 'Đang xử lý lượt khám khác.')}
                              icon={<Stethoscope />}
                              disabled
                            />
                          )
                        ) : patient.status === 'waiting' ? (
                          next && onCallNext && !calling ? (
                            <AdminTableAction
                              label={`Gọi bệnh nhân ${patient.name}`}
                              tooltip="Gọi bệnh nhân này vào khám"
                              icon={<Megaphone />}
                              tone="primary"
                              onClick={onCallNext}
                            />
                          ) : (
                            <AdminTableAction
                              label={`Chưa thể gọi ${patient.name}`}
                              tooltip={calling && next ? 'Đang gọi bệnh nhân…' : waitingActionTooltip(patient, next, callBlockedReason)}
                              icon={<Megaphone />}
                              disabled
                            />
                          )
                        ) : (
                          <AdminTableAction
                            label={`Lượt khám của ${patient.name} đã hoàn tất`}
                            tooltip="Lượt khám đã hoàn tất, không cần thao tác thêm."
                            icon={<CheckCircle2 />}
                            disabled
                          />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </ScrollableTable>
        </div>
      </div>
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
