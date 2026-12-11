import { CheckCircle2, Clock3, Megaphone, SearchX, Stethoscope, UserCheck, Users } from 'lucide-react';
import { AdminTableAction } from '@/src/shared/components/admin-table/AdminTableAction';
import { AdminTable, AdminTableColumns } from '@/src/shared/components/admin-table/AdminTable';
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
  function renderRowAction(patient: QueuePatient, next: boolean) {
    if (onPresent) {
      return (
        <AdminTableAction
          label={`Xác nhận có mặt cho ${patient.name}`}
          tooltip={pendingPresent?.has(patient.id) ? 'Đang xác nhận có mặt…' : 'Xác nhận bệnh nhân có mặt'}
          icon={<UserCheck />}
          tone="primary"
          disabled={pendingPresent?.has(patient.id)}
          onClick={() => onPresent(patient)}
        />
      );
    }
    if (onResumeReturn) {
      if (canResumeReturn) {
        return (
          <AdminTableAction
            label={`Tiếp tục chẩn đoán cho ${patient.name}`}
            tooltip="Vào trang khám bệnh để tiếp tục chẩn đoán"
            icon={<Stethoscope />}
            tone="primary"
            onClick={() => onResumeReturn(patient)}
          />
        );
      }
      let resumeTooltip = resumeBlockedReason || 'Đang xử lý lượt khám khác.';
      if (resumingReturnId === patient.id) {
        resumeTooltip = 'Đang mở trang khám bệnh…';
      }
      return (
        <AdminTableAction
          label={`Chưa thể tiếp tục chẩn đoán cho ${patient.name}`}
          tooltip={resumeTooltip}
          icon={<Stethoscope />}
          disabled
        />
      );
    }
    if (patient.status === 'waiting') {
      if (next && onCallNext && !calling) {
        return (
          <AdminTableAction
            label={`Gọi bệnh nhân ${patient.name}`}
            tooltip="Gọi bệnh nhân này vào khám"
            icon={<Megaphone />}
            tone="primary"
            onClick={onCallNext}
          />
        );
      }
      let callTooltip = waitingActionTooltip(patient, next, callBlockedReason);
      if (calling && next) {
        callTooltip = 'Đang gọi bệnh nhân…';
      }
      return (
        <AdminTableAction
          label={`Chưa thể gọi ${patient.name}`}
          tooltip={callTooltip}
          icon={<Megaphone />}
          disabled
        />
      );
    }
    return (
      <AdminTableAction
        label={`Lượt khám của ${patient.name} đã hoàn tất`}
        tooltip="Lượt khám đã hoàn tất, không cần thao tác thêm."
        icon={<CheckCircle2 />}
        disabled
      />
    );
  }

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
          {filtered && <button className="min-h-10 rounded-lg px-3 text-sm font-bold text-primary hover:bg-tint focus-visible:outline-2 focus-visible:outline-primary-pressed" onClick={onResetFilters} type="button">Xóa bộ lọc</button>}
        </div>
      );
    }
    return <div className="flex flex-col items-center px-6 py-16 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400"><SearchX aria-hidden="true" className="h-7 w-7" /></span><h3 className="mt-4 text-sm font-bold text-slate-800">{filtered ? 'Không tìm thấy bệnh nhân phù hợp' : emptyTitle || 'Chưa có bệnh nhân trong danh sách này'}</h3><p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">{filtered ? 'Thử tìm theo tên, số thứ tự hoặc chọn nhãn khác.' : emptyDescription || 'Bệnh nhân sẽ xuất hiện tại đây sau khi check-in.'}</p>{filtered && <button className="mt-4 rounded-lg px-3 py-2 text-xs font-bold text-primary hover:bg-tint focus-visible:outline-2 focus-visible:outline-primary-pressed" onClick={onResetFilters} type="button">Xóa bộ lọc</button>}</div>;
  }

  if (layout === 'table') {
    const headings = ['STT', 'Bệnh nhân', 'CCCD', 'Năm sinh', 'Trạng thái', 'Giờ check-in', detailLabel, 'Thao tác'];
    return (
      <div className="flex min-h-0 min-w-0 flex-1 flex-col px-5 pb-5 sm:px-6">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden border border-slate-200">
          <AdminTable stickyActions label="Bảng bệnh nhân theo trạng thái đã chọn" maxHeight="min(55dvh, 36rem)" className="min-h-64 lg:min-h-[26rem]">
            <table className="w-full min-w-[1200px] table-fixed text-left text-sm font-medium text-slate-800">
              <caption className="sr-only">Bệnh nhân theo trạng thái đã chọn</caption>
              <AdminTableColumns widths={[88, 270, 150, 100, 150, 130, 240, 80]} />
              <thead className="text-xs text-slate-600">
                <tr>
                  {headings.map(label => (
                    <th key={label} scope="col" className={`whitespace-nowrap py-3 font-semibold ${label === 'Thao tác' ? 'px-2 text-center' : 'px-4'}`}>{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {patients.map(patient => {
                  const next = patient.id === nextId;
                  const selected = patient.id === selectedId;
                  let statusLabel = statusLabels?.[patient.status] ?? patient.status;
                  if (patient.status === 'waiting' && patient.checkedIn === false) {
                    statusLabel = 'Chưa đến khám';
                  }
                  let rowTone = '';
                  if (selected) {
                    rowTone = 'bg-tint';
                  } else if (next) {
                    rowTone = 'bg-tint/50';
                  }
                  let checkInText = '-';
                  if (patient.checkedIn && /^\d{2}:\d{2}$/.test(patient.checkIn)) {
                    checkInText = patient.checkIn;
                  }
                  let citizenIdText = '-';
                  if (patient.maskedCitizenId) {
                    citizenIdText = patient.maskedCitizenId;
                  }
                  let birthYearText = '-';
                  if (patient.birthYear) {
                    birthYearText = String(patient.birthYear);
                  }
                  return (
                    <tr key={patient.id} className={`transition-colors hover:bg-slate-50 focus-within:bg-tint ${rowTone}`}>
                      <td className="px-4 py-4 align-middle">
                        <strong className={`text-base font-extrabold tabular-nums [overflow-wrap:anywhere] ${next ? 'text-primary' : 'text-slate-900'}`}>{String(patient.number).padStart(3, '0')}</strong>
                        {next && <span className="block text-xs font-semibold text-primary">Tiếp theo</span>}
                      </td>
                      <td className="min-w-40 px-4 py-4 align-middle [overflow-wrap:anywhere]"><PatientIdentity patient={patient} compact hideBirthYear hideCitizenId hideReturnTag /></td>
                      <td className="whitespace-nowrap px-4 py-4 align-middle tabular-nums">{citizenIdText}</td>
                      <td className="whitespace-nowrap px-4 py-4 align-middle tabular-nums">{birthYearText}</td>
                      <td className="px-4 py-4 align-middle">
                        <StatusBadge tone={queueStatusTone(patient)}>{statusLabel}</StatusBadge>
                        {patient.status === 'return-ready' && patient.clinicalProgress && <p className="mt-1 text-xs text-slate-600">{patient.clinicalProgress}</p>}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 align-middle tabular-nums">{checkInText}</td>
                      <td className="min-w-40 px-4 py-4 align-middle [overflow-wrap:anywhere]">{patient.detail}</td>
                      <td className="px-3 py-4 text-center align-middle">
                        {renderRowAction(patient, next)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </AdminTable>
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
          const rowClass = `grid w-full grid-cols-[42px_minmax(0,1fr)] items-start gap-x-3 gap-y-3 px-4 py-5 text-left transition-colors sm:px-6 xl:grid-cols-[52px_minmax(190px,1.5fr)_minmax(180px,1fr)_100px] xl:items-center xl:gap-4 ${selected ? 'bg-emerald-50 shadow-[inset_4px_0_0_#059669] ring-1 ring-inset ring-emerald-200 [&_h3]:text-emerald-900' : isNext ? 'clinical-queue-next bg-tint-border shadow-[inset_4px_0_0_#1d4ed8] [&_h3]:font-extrabold [&_h3]:text-primary-pressed' : 'hover:bg-slate-50/70'}`;
          const content = <>
              <div className="pt-0.5 xl:pt-0"><span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl text-sm font-extrabold tabular-nums ${isNext ? 'bg-primary text-white shadow-sm' : 'bg-slate-100/80 text-slate-600'}`}>{String(patient.number).padStart(3, '0')}</span>{isNext && <span className="clinical-queue-next-badge mt-2 block rounded bg-primary py-1 text-center text-[9px] font-extrabold uppercase leading-3 text-white">Tiếp theo</span>}</div>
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
