'use client';

import { AdminDetailRow } from '@/src/shared/components/admin-table/AdminDetailRow';

import {useSearchParams} from 'next/navigation';
import {useCallback, useEffect, useRef, useState} from 'react';
import { AdminTableAction } from '@/src/shared/components/admin-table/AdminTableAction';
import {CalendarDays, Eye, LogIn, RefreshCw} from 'lucide-react';
import {AutoSearchBar} from '@/src/shared/components/AutoSearchBar';
import {DateInput, dateInputIso} from '@/src/shared/components/DateInput';
import {AdminListPanel, AdminListToolbar} from '@/src/shared/components/admin-table/AdminListPanel';
import {AdminTable, AdminTableColumns} from '@/src/shared/components/admin-table/AdminTable';
import {AdminListFilter} from '@/src/shared/components/admin-table/AdminListFilter';
import {DataTablePagination} from '@/src/shared/components/pagination';
import {ToastMessage} from '@/src/shared/components/ToastMessage';
import {formatDisplayDate} from '@/src/shared/utils/date-format';
import {appointmentChannelLabel, appointmentStatusConfig} from '@/src/shared/types/appointment';
import {AppointmentStatusBadge} from '@/src/shared/components/AppointmentStatusBadge';
import {bookingToday} from '@/src/features/booking/utils/booking-dates';
import type {ApiPage} from '@/src/shared/lib/clinical-api';
import type {ReceptionAppointment, ReceptionAppointmentListItem, ReceptionInvoice} from '../api/reception-api';
import {ReceptionInvoiceStatus} from './ReceptionInvoiceStatus';
import {useReceptionData} from '../ReceptionDataProvider';
import {ReceptionAppointments} from './ReceptionAppointments';
import {ReceptionDialog} from './ReceptionDialog';
import { AdminAdvancedFilters } from '@/src/shared/components/admin-table/AdminAdvancedFilters';
import {receptionError} from './reception-ui';

const statuses = [
    {value: '', label: 'Tất cả trạng thái'},
    ...(['PENDING_SPECIALTY', 'BOOKED', 'CHECKED_IN', 'CANCELLED', 'ABSENT', 'COMPLETED'] as const)
        .map(value => ({value, label: appointmentStatusConfig(value).label})),
];
const sessions = [{value: '', label: 'Tất cả ca khám'}, {value: 'MORNING', label: 'Buổi sáng'}, {
    value: 'AFTERNOON',
    label: 'Buổi chiều'
}] as const;
const serviceTypes = [{value: '', label: 'Tất cả hình thức'}, {value: 'BHYT', label: 'BHYT'}, {value: 'SERVICE', label: 'Dịch vụ'}] as const;
type Result = { key: string; data?: ApiPage<ReceptionAppointmentListItem>; error?: string };

export function ReceptionAppointmentList() {
    const params = useSearchParams();
    const initialCode = params.get('reference') || params.get('appointmentCode') || params.get('qrToken');
    const [lookupOpen, setLookupOpen] = useState(params.has('checkin') && !initialCode);
    const {api} = useReceptionData();
    const [dateText, setDateText] = useState(() => formatDisplayDate(bookingToday()));
    const date = dateInputIso(dateText);
    const [query, setQuery] = useState('');
    const [keyword, setKeyword] = useState('');
    const [status, setStatus] = useState('');
    const [session, setSession] = useState('');
    const [serviceType, setServiceType] = useState<'' | 'BHYT' | 'SERVICE'>('');
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(20);
    const [revision, setRevision] = useState(0);
    const [result, setResult] = useState<Result | null>(null);
    const [selected, setSelected] = useState<{ code: string } | null>(params.has('checkin') && initialCode ? {code: initialCode} : null);
    const [closing, setClosing] = useState(false);
    const [appointmentHeader, setAppointmentHeader] = useState<ReceptionAppointment | null>(null);
    const [invoiceView, setInvoiceView] = useState(false);
    const [invoiceHeader, setInvoiceHeader] = useState<ReceptionInvoice | null>(null);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState('');
    const returnFocus = useRef<HTMLElement | null>(null);
    const key = JSON.stringify([date, keyword, status, session, serviceType, page, size, revision]);
    const current = result?.key === key ? result : null;
    const loading = Boolean(date) && current === null;
    const data = current?.data;
    useEffect(() => {
        if (!date) return;
        const controller = new AbortController();
        api.appointments({
            appointmentDate: date, keyword: keyword || undefined,
            status: (status || undefined) as ReceptionAppointmentListItem['status'] | undefined,
            session: (session || undefined) as ReceptionAppointmentListItem['session'] | undefined,
            serviceType: serviceType || undefined,
            pageable: {page, size}
        }, controller.signal).then(data => {
            if (controller.signal.aborted) return;
            if (page > 0 && page >= Math.max(1, data.totalPages)) {
                setPage(0);
                return;
            }
            setResult({key, data});
        }).catch(error => {
            if (!controller.signal.aborted) setResult({key, error: receptionError(error)});
        });
        return () => controller.abort();
    }, [api, date, keyword, status, session, serviceType, page, size, revision, key]);
    const search = useCallback((value: string) => {
        setKeyword(value);
        setPage(0);
    }, [setKeyword, setPage]);

    function close() {
        if (busy) return;
        setClosing(true);
    }

    return <>
        <AdminListPanel title="Tra cứu lịch hẹn" headingLevel="h1" aria-label="Tra cứu lịch hẹn" appointmentListLayout
                        icon={<CalendarDays className="size-5"/>}
                        actions={<button type="button" className="rounded-lg bg-primary px-4 py-2 font-semibold text-white" onClick={event => { returnFocus.current = event.currentTarget; setLookupOpen(true); }}>Check-in bằng mã QR</button>}
                        headerContent={<AdminListToolbar disabled={busy} compact className="min-w-0 basis-full border-0 bg-transparent p-0 sm:px-0">
                <AutoSearchBar aria-label="Tìm kiếm lịch hẹn" placeholder="Tìm theo tên bệnh nhân"
                               className="min-w-0 flex-1"
                               value={query} appliedValue={keyword} onValueChange={setQuery} onSearch={search}
                               maxLength={255}/>
                <div className="w-36 shrink-0"><label htmlFor="appointment-list-date"
                                                       className="sr-only">Ngày khám</label>
                    <DateInput id="appointment-list-date" value={dateText} onChange={v => {
                        setDateText(v);
                        setPage(0);
                    }}
                               className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-3 pr-11 text-sm font-medium text-slate-800 hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-primary-pressed"
                               invalid={!date} describedBy={!date ? 'appointment-list-date-error' : undefined}/>
                </div>
                <AdminAdvancedFilters disabled={busy} activeCount={Number(Boolean(status)) + Number(Boolean(session)) + Number(Boolean(serviceType))}
                  onReset={() => { setStatus(''); setSession(''); setServiceType(''); setPage(0); }}>
                <AdminListFilter floatingResults stackedLabel label="Trạng thái" value={status} options={statuses} onChange={v => {
                    setStatus(v);
                    setPage(0);
                }}/>
                <AdminListFilter floatingResults stackedLabel label="Ca khám" value={session} options={sessions} onChange={v => {
                    setSession(v);
                    setPage(0);
                }}/>
                <AdminListFilter floatingResults stackedLabel label="Hình thức" value={serviceType} options={serviceTypes} onChange={value => {
                    setServiceType(value);
                    setPage(0);
                }}/>
                </AdminAdvancedFilters>
                <AdminTableAction size="toolbar" label="Làm mới" icon={<RefreshCw aria-hidden="true" />}
                                  disabled={busy} onClick={() => setRevision(v => v + 1)}/>
                {!date && <p id="appointment-list-date-error" role="status" className="basis-full text-xs text-red-700">Nhập ngày hợp lệ theo định dạng DD/MM/YYYY.</p>}
            </AdminListToolbar>}>
            {current?.error && <div role="alert" className="space-y-2 p-5 text-sm text-rose-700"><p>{current.error}</p>
                <button type="button" className="font-semibold underline" onClick={() => setRevision(v => v + 1)}>Thử
                    tải lại
                </button>
            </div>}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col px-5 pb-4 sm:px-6">
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden border border-slate-200">
            <AdminTable stickyActions label="Bảng lịch hẹn của cơ sở" maxHeight="min(55dvh, 36rem)"
                        className="lg:min-h-32 lg:max-h-none!" aria-busy={loading}>
                <table className="w-full min-w-[1100px] text-left text-sm font-medium text-slate-800">
                    <AdminTableColumns fixedLastColumn widths={[174, 144, 144, 142, 144, 122, 142, 80]}/>
                    <thead className="text-xs text-slate-600">
                    <tr>{['Bệnh nhân', 'Hình thức khám', 'Hình thức đăng ký', 'Chuyên khoa', 'Bác sĩ', 'Khung giờ', 'Trạng thái', 'Thao tác'].map(label =>
                        <th key={label} scope="col"
                            className={`whitespace-nowrap py-3 font-semibold ${label === 'Thao tác' ? 'px-2 text-center' : 'px-4'}`}>{label}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                    {loading && <tr>
                        <td colSpan={8} className="p-10 text-center text-slate-600"><span role="status">Đang tải lịch hẹn…</span>
                        </td>
                    </tr>}
                    {!date && <tr>
                        <td colSpan={8} className="p-10 text-center text-slate-600">Chọn ngày khám để xem danh sách lịch
                            hẹn.
                        </td>
                    </tr>}
                    {date && !loading && !current?.error && !data?.content.length && <tr>
                        <td colSpan={8} className="p-10 text-center text-slate-600"><span role="status">Không có lịch hẹn phù hợp với ngày và bộ lọc đã chọn.</span>
                        </td>
                    </tr>}
                    {data?.content.map(a => {
                        const canCheckIn = a.appointmentDate === bookingToday() && ['BOOKED', 'ABSENT'].includes(a.status);
                        const showDetails = a.status === 'CHECKED_IN' || a.status === 'COMPLETED';
                        const actionLabel = showDetails ? 'Xem chi tiết' : 'Check-in';
                        const ActionIcon = showDetails ? Eye : LogIn;
                        return <AdminDetailRow key={a.appointmentId} title={`Chi tiết lịch hẹn ${a.appointmentCode}`} disabled={busy || loading} onOpen={() => { returnFocus.current = document.activeElement as HTMLElement; setSelected({code: a.appointmentCode}); }}>
                            <td className="min-w-40 max-w-56 px-4 py-4 font-semibold [overflow-wrap:anywhere]">
                                {a.patientName?.trim() || '-'}
                            </td>
                            <td className="whitespace-nowrap px-4 py-4">{a.serviceType === 'BHYT' ? 'BHYT' : a.serviceType === 'SERVICE' ? 'Dịch vụ' : '-'}</td>
                            <td className="whitespace-nowrap px-4 py-4">{a.channel ? appointmentChannelLabel(a.channel) : '-'}</td>
                            <td className="min-w-36 px-4 py-4">{a.specialtyName?.trim() || '-'}</td>
                            <td className="min-w-36 px-4 py-4">{a.doctorName?.trim() || '-'}</td>

                            <td className="whitespace-nowrap px-4 py-4 tabular-nums">
                                <p>{a.startTime.slice(0, 5)}–{a.endTime?.slice(0, 5) ?? '-'}</p>
                            </td>
                            <td className="px-4 py-4"><AppointmentStatusBadge soft status={a.status} displayStatus={a.displayStatus} /></td>
                            <td className="px-3 py-4 text-center align-middle">
                              <AdminTableAction label={actionLabel}
                                icon={<ActionIcon />} tone={showDetails ? 'default' : 'primary'} disabled={!showDetails && !canCheckIn}
                                aria-haspopup="dialog" onClick={event => {
                                  returnFocus.current = event.currentTarget;
                                  setSelected({code: a.appointmentCode});
                                }} />
                            </td>
                        </AdminDetailRow>;
                    })}
                    </tbody>
                </table>
            </AdminTable>
            </div>
            {data && <DataTablePagination pageIndex={page} pageSize={size} totalRecords={data.totalElements}
                                          disabled={loading} onPageChange={setPage} onPageSizeChange={value => {
                setSize(value);
                setPage(0);
            }}
                                          recordLabel="lịch hẹn" ariaLabel="Phân trang lịch hẹn"
                                          className="mt-4 rounded-none border-t-0 px-0! py-0!"/>}
            </div>
        </AdminListPanel>
        {lookupOpen && <ReceptionDialog title="Check-in bằng QR" onClose={() => setLookupOpen(false)}>
          <ReceptionAppointments pending={false} onLookupResult={code => { setLookupOpen(false); setSelected({code}); }} />
        </ReceptionDialog>}
        {selected && <ReceptionDialog compact flush={invoiceView} headerBadge={invoiceView ? invoiceHeader && <ReceptionInvoiceStatus invoice={invoiceHeader} /> : appointmentHeader?.appointmentCode === selected.code ? <AppointmentStatusBadge soft status={appointmentHeader.status} displayStatus={appointmentHeader.displayStatus} /> : undefined} wide title={invoiceView ? 'Chi tiết hóa đơn' : 'Chi tiết lịch hẹn'}
                                      open={!closing} onClose={close} onAfterClose={() => {
                                          setSelected(null);
                                          setClosing(false);
                                          returnFocus.current?.focus();
                                      }}>
            <ReceptionAppointments key={selected.code} pending={false} initialReference={selected.code} detailOnly
                                   allowCheckIn onDetailChange={setAppointmentHeader}
                                   onInvoiceChange={setInvoiceHeader} onInvoiceViewChange={setInvoiceView}
                                   onBusyChange={setBusy} onUpdated={() => {
                setRevision(v => v + 1);
                setNotice('Đã cập nhật lịch hẹn.');
            }}/>
        </ReceptionDialog>}
        <ToastMessage message={notice} onDismiss={() => setNotice('')}/>
    </>;
}
