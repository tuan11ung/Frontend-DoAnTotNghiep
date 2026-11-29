'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, Eye, LogIn, RefreshCw } from 'lucide-react';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { DateInput, dateInputIso } from '@/src/shared/components/DateInput';
import { AdminListPanel, AdminListToolbar } from '@/src/shared/components/admin-table/AdminListPanel';
import { AdminTable, AdminTableColumns } from '@/src/shared/components/admin-table/AdminTable';
import { AdminListFilter } from '@/src/shared/components/admin-table/AdminListFilter';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { ToastMessage } from '@/src/shared/components/ToastMessage';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { appointmentStatusConfig } from '@/src/shared/types/appointment';
import { bookingToday } from '@/src/features/booking/utils/booking-dates';
import type { ApiPage } from '@/src/shared/lib/clinical-api';
import type { ReceptionAppointmentListItem } from '../api/reception-api';
import { useReceptionData } from '../ReceptionDataProvider';
import { ReceptionAppointments } from './ReceptionAppointments';
import { ReceptionDialog } from './ReceptionDialog';
import { receptionError } from './reception-ui';

const statuses = [
  { value: '', label: 'Tất cả trạng thái' }, { value: 'PENDING_SPECIALTY', label: 'Chờ phân chuyên khoa' },
  { value: 'BOOKED', label: 'Đã đặt lịch' }, { value: 'CHECKED_IN', label: 'Đã check-in' },
  { value: 'CANCELLED', label: 'Đã hủy' }, { value: 'ABSENT', label: 'Vắng mặt' }, { value: 'COMPLETED', label: 'Hoàn thành' },
] as const;
const sessions = [{ value: '', label: 'Tất cả ca' }, { value: 'MORNING', label: 'Buổi sáng' }, { value: 'AFTERNOON', label: 'Buổi chiều' }] as const;
type Result = { key: string; data?: ApiPage<ReceptionAppointmentListItem>; error?: string };

export function ReceptionAppointmentList() {
  const { api } = useReceptionData();
  const [dateText, setDateText] = useState(() => formatDisplayDate(bookingToday()));
  const date = dateInputIso(dateText);
  const [query, setQuery] = useState('');
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState('');
  const [session, setSession] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [selected, setSelected] = useState<{ code: string; checkIn: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const returnFocus = useRef<HTMLButtonElement | null>(null);
  const key = JSON.stringify([date, keyword, status, session, page, size, revision]);
  const current = result?.key === key ? result : null;
  const loading = Boolean(date) && current === null;
  const data = current?.data;
  useEffect(() => {
    if (!date) return;
    const controller = new AbortController();
    api.appointments({ appointmentDate: date, keyword: keyword || undefined,
      status: (status || undefined) as ReceptionAppointmentListItem['status'] | undefined,
      session: (session || undefined) as ReceptionAppointmentListItem['session'] | undefined,
      pageable: { page, size } }, controller.signal).then(data => {
      if (controller.signal.aborted) return;
      if (page > 0 && page >= Math.max(1, data.totalPages)) { setPage(0); return; }
      setResult({ key, data });
    }).catch(error => { if (!controller.signal.aborted) setResult({ key, error: receptionError(error) }); });
    return () => controller.abort();
  }, [api, date, keyword, status, session, page, size, revision, key]);
  const search = useCallback((value: string) => { setKeyword(value); setPage(0); }, [setKeyword, setPage]);
  function close() {
    if (busy) return;
    setSelected(null);
    returnFocus.current?.focus();
  }
  return <>
    <AdminListPanel title="Lịch hẹn tại cơ sở" headingLevel="h1" aria-label="Danh sách lịch hẹn" className="overflow-visible" icon={<CalendarDays className="size-5" />}
      actions={<button type="button" disabled={loading || !date} onClick={() => setRevision(v => v + 1)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">
        <RefreshCw aria-hidden="true" className="size-4" />Làm mới danh sách
      </button>}>
      <AdminListToolbar>
        <AutoSearchBar aria-label="Tìm kiếm lịch hẹn" placeholder="Mã lịch hẹn hoặc tên người khám" className="min-w-0 flex-1 basis-64 [&_input]:border-slate-400"
          value={query} appliedValue={keyword} onValueChange={setQuery} onSearch={search} maxLength={255} />
        <div className="w-full sm:w-44"><label htmlFor="appointment-list-date" className="mb-1.5 block text-sm font-semibold text-slate-700">Ngày khám</label>
          <DateInput id="appointment-list-date" value={dateText} onChange={v => { setDateText(v); setPage(0); }}
            className="h-11 w-full rounded-lg border border-slate-400 bg-white pl-3 pr-11 text-sm focus-visible:outline-2 focus-visible:outline-blue-600"
            invalid={!date} describedBy={!date ? 'appointment-list-date-error' : undefined} />
        </div>
        <AdminListFilter stackedLabel label="Trạng thái" value={status} options={statuses} onChange={v => { setStatus(v); setPage(0); }} />
        <AdminListFilter stackedLabel label="Ca khám" value={session} options={sessions} onChange={v => { setSession(v); setPage(0); }} />
      </AdminListToolbar>
      {!date && <p id="appointment-list-date-error" role="status" className="px-5 py-3 text-sm text-rose-700">Vui lòng nhập ngày hợp lệ theo định dạng DD/MM/YYYY.</p>}
      {current?.error && <div role="alert" className="space-y-2 p-5 text-sm text-rose-700"><p>{current.error}</p><button type="button" className="font-semibold underline" onClick={() => setRevision(v => v + 1)}>Thử tải lại</button></div>}
      <AdminTable stickyActions label="Bảng lịch hẹn của cơ sở" maxHeight="min(55dvh, 36rem)" className="lg:min-h-32 lg:max-h-none!" aria-busy={loading}>
        <table className="w-full min-w-[1031px] text-left text-sm">
          <AdminTableColumns widths={[174, 122, 142, 144, 147, 142, 160]} />
          <thead className="text-xs text-slate-500"><tr>{['Người khám', 'Thời gian hẹn', 'Chuyên khoa', 'Bác sĩ', 'Phòng khám', 'Trạng thái', 'Thao tác'].map(label => <th key={label} scope="col" className="whitespace-nowrap px-4 py-3 font-semibold">{label}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {loading && <tr><td colSpan={7} className="p-10 text-center text-slate-500"><span role="status">Đang tải lịch hẹn…</span></td></tr>}
            {!date && <tr><td colSpan={7} className="p-10 text-center text-slate-500">Chọn ngày khám để xem danh sách lịch hẹn.</td></tr>}
            {date && !loading && !current?.error && !data?.content.length && <tr><td colSpan={7} className="p-10 text-center text-slate-500"><span role="status">Không có lịch hẹn phù hợp với ngày và bộ lọc đã chọn.</span></td></tr>}
            {data?.content.map(a => {
              const canCheckIn = a.appointmentDate === bookingToday() && ['BOOKED', 'ABSENT'].includes(a.status);
              const showDetails = a.status === 'CHECKED_IN' || a.status === 'COMPLETED';
              const actionLabel = showDetails ? 'Xem chi tiết' : 'Check-in';
              const ActionIcon = showDetails ? Eye : LogIn;
              const statusConfig = appointmentStatusConfig(a.status, a.displayStatus);
              return <tr key={a.appointmentId} className="hover:bg-slate-50">
                <td className="min-w-40 max-w-56 px-4 py-4 font-semibold [overflow-wrap:anywhere]">
                  {a.patientName?.trim() || '-'}
                  {a.serviceType && ['BHYT', 'SERVICE'].includes(a.serviceType) &&
                    <span className="mt-1 block text-xs font-normal text-slate-500">{a.serviceType === 'BHYT' ? 'BHYT' : 'Dịch vụ'}</span>}
                </td>
                <td className="whitespace-nowrap px-4 py-4 tabular-nums"><p>{a.startTime.slice(0, 5)}–{a.endTime?.slice(0, 5) ?? '-'}</p><p className="mt-1 text-xs text-slate-500">{a.session === 'MORNING' ? 'Sáng' : 'Chiều'}</p></td>
                <td className="min-w-36 px-4 py-4">{a.specialtyName?.trim() || '-'}</td>
                <td className="min-w-36 px-4 py-4">{a.doctorName?.trim() || '-'}</td>
                <td className="min-w-32 px-4 py-4">{a.roomName?.trim() || '-'}<p className="mt-1 text-xs text-slate-500">{a.roomLocation}</p></td>
                <td className="px-4 py-4"><span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${statusConfig.bgClass} ${statusConfig.colorClass}`}>{statusConfig.label}</span></td>

                <td className="px-4 py-4 text-left">
                  <button type="button" disabled={!showDetails && !canCheckIn}
                    title={!showDetails && !canCheckIn ? 'Chỉ tiếp nhận lịch hôm nay có trạng thái đã đặt hoặc vắng mặt' : undefined}
                    aria-haspopup="dialog" aria-label={`${actionLabel} lịch ${a.appointmentCode}`}
                    onClick={event => { returnFocus.current = event.currentTarget; setSelected({ code: a.appointmentCode, checkIn: !showDetails }); }}
                    className={`inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-lg border px-2.5 text-sm font-semibold transition-colors ${showDetails ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100' : 'border-blue-700 bg-blue-700 text-white hover:border-blue-800 hover:bg-blue-800 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400'}`}>
                    <ActionIcon aria-hidden="true" className="size-4 shrink-0" />
                    <span className="inline-grid whitespace-nowrap">
                      <span aria-hidden="true" className="invisible col-start-1 row-start-1">Xem chi tiết</span>
                      <span className="col-start-1 row-start-1">{actionLabel}</span>
                    </span>
                  </button>
                </td>
              </tr>;
            })}
          </tbody>
        </table>
      </AdminTable>
      {data && <DataTablePagination pageIndex={page} pageSize={size} totalRecords={data.totalElements}
        disabled={loading} onPageChange={setPage} onPageSizeChange={value => { setSize(value); setPage(0); }}
        recordLabel="lịch hẹn" ariaLabel="Phân trang lịch hẹn" className="rounded-b-2xl" />}
    </AdminListPanel>
    {selected && <ReceptionDialog title={selected.checkIn ? 'Đối chiếu và check-in lịch hẹn' : 'Chi tiết lịch hẹn'} onClose={close}>
      <ReceptionAppointments key={selected.code} pending={false} initialReference={selected.code} detailOnly allowCheckIn={selected.checkIn}
        onBusyChange={setBusy} onUpdated={() => {
          setSelected(value => value && { ...value, checkIn: false });
          setRevision(v => v + 1);
          setNotice('Đã check-in lịch hẹn thành công.');
        }} />
    </ReceptionDialog>}
    <ToastMessage message={notice} onDismiss={() => setNotice('')} />
  </>;
}
