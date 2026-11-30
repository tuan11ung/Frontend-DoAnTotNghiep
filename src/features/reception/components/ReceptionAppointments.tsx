'use client';

import { FormSelect } from '@/src/shared/components/FormSelect';
import { ToastMessage } from '@/src/shared/components/ToastMessage';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { CalendarDays, Eye, LoaderCircle, RefreshCw, ScanLine } from 'lucide-react';

import { AdminListPanel, AdminPanelBody } from '@/src/shared/components/admin-table/AdminListPanel';
import { AdminTable, AdminTableColumns } from '@/src/shared/components/admin-table/AdminTable';
import { AdminDetailRow } from '@/src/shared/components/admin-table/AdminDetailRow';
import { AdminTableAction } from '@/src/shared/components/admin-table/AdminTableAction';
import { PaginationBar } from '@/src/shared/components/pagination';
import Link from 'next/link';
import { editPreviewBooking } from '../api/reception-preview-api';
import { ReceptionDialog } from './ReceptionDialog';
import { ReceptionQrScanner } from './ReceptionQrScanner';
import { ReceptionQrImageUpload } from './ReceptionQrImageUpload';
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { type SpecialtyTransferQuote, type PendingAppointment, type ReceptionAppointment, type ReceptionSlot } from '../api/reception-api';
import { useReceptionData } from '../ReceptionDataProvider';
import { ClinicalApiError, type ApiPage } from '@/src/shared/lib/clinical-api';
import { receptionButton, receptionError, receptionField, receptionQrButton } from './reception-ui';
import { money } from '@/src/features/patient-payments/payment.types';
import { ReceptionCheckInResult } from './ReceptionCheckInResult';
import { CarePaymentBadge, type CarePaymentStatus } from '@/src/shared/components/CarePaymentBadge';
import { loadSearchPages } from '@/src/shared/lib/search-pagination';
import { ReceptionSpecialtyChange } from './ReceptionSpecialtyChange';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { AppointmentStatusBadge } from '@/src/shared/components/AppointmentStatusBadge';

function canSearchReference(value: string) {
  if (/^LH\d*$/i.test(value)) return value.length >= 20;
  if (/^(?:DEMO:)?AP-?\d*$/i.test(value)) return /\d{4,}$/.test(value);
  return value.length >= 4;
}

function AppointmentPaymentStatus({ appointmentId, appointmentCode, status }: Pick<ReceptionAppointment, 'appointmentId' | 'appointmentCode' | 'status'>) {
  const { api, href } = useReceptionData();
  const [payment, setPayment] = useState<{ status: CarePaymentStatus | 'error'; invoiceId?: number; checkedIn?: boolean } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    loadSearchPages(page => api.invoices(appointmentCode, page, { signal }), signal).then(invoices => {
      if (signal.aborted) return;
      const matched = invoices.filter(invoice =>
        (invoice.appointmentId === appointmentId || invoice.appointmentCode === appointmentCode) &&
        invoice.kind !== 'PARACLINICAL',
      );
      const invoice = matched.find(item => item.status === 'UNPAID')
        ?? matched.find(item => item.status === 'PAID') ?? matched[0];
      setPayment(invoice ? { status: invoice.status, invoiceId: invoice.id, checkedIn: invoice.encounterId != null } : { status: 'NOT_BILLED' });
    }).catch(() => { if (!signal.aborted) setPayment({ status: 'error' }); });
    return () => controller.abort();
  }, [api, appointmentCode, appointmentId]);

  const checkedIn = payment?.checkedIn && (status === 'CHECKED_IN' || status === 'COMPLETED');

  return <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm">
    <dl>
      <dt className="text-slate-500">Thanh toán tiền khám</dt>
      <dd className="mt-1" aria-live="polite">
        {payment === null ? 'Đang kiểm tra…' : payment.status === 'error' ? 'Không tải được trạng thái' : <CarePaymentBadge status={payment.status} />}
        {payment?.status === 'UNPAID' && !checkedIn && <p className="mt-1 text-xs text-slate-600">Cần check-in trước khi thu tiền.</p>}
      </dd>
    </dl>
    {checkedIn && payment?.invoiceId !== undefined && <Link className={`${receptionButton} ml-auto`} href={href('checkout', { invoiceId: String(payment.invoiceId) })}>
      {payment.status === 'UNPAID' ? 'Thanh toán' : 'Xem hóa đơn'}
    </Link>}
  </div>;
}

export function ReceptionAppointments({ pending, initialReference, detailOnly = false, allowCheckIn = true, onUpdated, onBusyChange }: {
  pending: boolean; initialReference?: string; detailOnly?: boolean; allowCheckIn?: boolean;
  onUpdated?: () => void; onBusyChange?: (busy: boolean) => void;
}) {
  const { api: receptionApi, demo, href } = useReceptionData();
  const [reference, setReference] = useState(''); const [appointment, setAppointment] = useState<ReceptionAppointment | null>(null);
  const [records, setRecords] = useState<ApiPage<PendingAppointment> | null>(null); const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [slots, setSlots] = useState<ReceptionSlot[] | null>(null); const [slotId, setSlotId] = useState(''); const [notice, setNotice] = useState('');
  const [edit,setEdit]=useState<string|null>(null);
  const [changingSpecialty, setChangingSpecialty] = useState(false);
  const lock = useRef(false);
  const lookupController = useRef<AbortController>(null);
  const currentReference = useRef('');
  const lastLookup = useRef('');
  const [appliedReference, setAppliedReference] = useState('');
  const [lookingUp, setLookingUp] = useState(Boolean(initialReference));
  const [lookupFailure, setLookupFailure] = useState<{ notFound: boolean; message: string } | null>(null);
  const imageGeneration = useRef(0);
  const [imageVersion, setImageVersion] = useState(0);
  const [acceptedSettlement, setAcceptedSettlement] = useState<SpecialtyTransferQuote>();
  const [acceptedCode, setAcceptedCode] = useState<string | null>(null);
  const [acceptedPaymentStatus,setAcceptedPaymentStatus]=useState<CarePaymentStatus>();
  const [scanning, setScanning] = useState(false);
  const cameraButton = useRef<HTMLButtonElement>(null);
  useEffect(() => () => lookupController.current?.abort(), []);
  useEffect(() => {
    if (!pending) return;
    const controller = new AbortController();
    receptionApi.pending(page, controller.signal).then(data => { if (!controller.signal.aborted) setRecords(data); }).catch(e => { if (!controller.signal.aborted) setError(receptionError(e)); });
    return () => controller.abort();
  }, [page, revision, pending, receptionApi]);
  useEffect(() => {
    if (!pending || appointment?.status !== 'PENDING_SPECIALTY') return;
    const controller = new AbortController();
    receptionApi.slots(appointment.appointmentDate, false, controller.signal, appointment.appointmentId).then(data => {
      if (!controller.signal.aborted) setSlots(data.filter(s => s.serviceType === 'BHYT' && s.startTime === appointment.startTime && s.endTime === appointment.endTime));
    }).catch(e => { if (!controller.signal.aborted) setError(receptionError(e)); });
    return () => controller.abort();
  }, [appointment, pending, receptionApi]);
  async function lookup(value: string) {
    if (lock.current) return; lock.current = true; setBusy(true); setError(''); setNotice(''); setSlots(null); setSlotId('');
    try { setAppointment(await receptionApi.appointment(value.trim())); }
    catch (e) { setAppointment(null); setError(receptionError(e)); }
    finally { lock.current = false; setBusy(false); }
  }
  function resetCheckInLookup(value: string) {
    lookupController.current?.abort();
    lookupController.current = null;
    currentReference.current = value.trim();
    lastLookup.current = '';
    setReference(value);
    setAppliedReference('');
    setLookingUp(false);
    setLookupFailure(null);
    setAppointment(null);
    setError('');
    setNotice('');
  }
  function cancelImageRead() {
    setImageVersion(++imageGeneration.current);
  }
  const lookupCheckIn = useCallback(async (value: string, retry = false) => {
    if (lock.current || !value || value !== currentReference.current || (!retry && value === lastLookup.current)) return;
    lookupController.current?.abort();
    const controller = new AbortController();
    lookupController.current = controller;
    lastLookup.current = value;
    setAppliedReference(value);
    setLookupFailure(null);
    setLookingUp(true);
    try {
      const result = await receptionApi.appointment(value, controller.signal);
      if (!controller.signal.aborted) setAppointment(result);
    } catch (cause) {
      if (controller.signal.aborted) return;
      const notFound = cause instanceof ClinicalApiError ? cause.status === 404 :
        demo && cause instanceof Error && cause.message.startsWith('Không tìm thấy lịch hẹn');
      const message = notFound ? 'Vui lòng kiểm tra lại mã lịch hẹn hoặc sử dụng mã QR của bệnh nhân.' :
        cause instanceof TypeError ? 'Không thể kết nối để tra cứu lịch hẹn. Vui lòng thử lại.' :
        cause instanceof ClinicalApiError && (cause.status === 401 || cause.status === 403) ? 'Phiên đăng nhập đã hết hạn hoặc tài khoản chưa có quyền tra cứu.' :
        'Tra cứu lịch hẹn thất bại. Vui lòng thử lại.';
      setLookupFailure({ notFound, message });
    } finally {
      if (!controller.signal.aborted) {
        lookupController.current = null;
        setLookingUp(false);
      }
    }
  }, [demo, receptionApi]);
  useEffect(() => {
    if (!initialReference) return;
    const controller = new AbortController();
    currentReference.current = initialReference;
    lastLookup.current = initialReference;
    receptionApi.appointment(initialReference, controller.signal).then(result => {
      if (!controller.signal.aborted) setAppointment(result);
    }).catch(cause => {
      if (!controller.signal.aborted) setLookupFailure({ notFound: false, message: receptionError(cause) });
    }).finally(() => { if (!controller.signal.aborted) setLookingUp(false); });
    return () => controller.abort();
  }, [initialReference, receptionApi]);
  useEffect(() => { onBusyChange?.(busy); }, [busy, onBusyChange]);
  const searchReference = useCallback((value: string) => {
    if (canSearchReference(value)) void lookupCheckIn(value);
  }, [lookupCheckIn]);
  function scanReference(value: string) {
    resetCheckInLookup(value);
    void lookupCheckIn(value.trim());
  }
  function closeScanner() {
    setScanning(false);
    requestAnimationFrame(() => cameraButton.current?.focus());
  }
  async function act(event: FormEvent) {
    event.preventDefault();
    if (lock.current || !appointment || (!pending && (!allowCheckIn || lookupController.current || currentReference.current !== lastLookup.current))) return;
    lock.current = true; setBusy(true); setError('');
    try {
      if (pending) {
        const updated = await receptionApi.assign(appointment.appointmentId, Number(slotId)); setAppointment(updated);
        setNotice(demo ? 'Đã phân chuyên khoa trong dữ liệu demo. Không gửi email thật.' : 'Đã phân chuyên khoa. Email xác nhận đang được gửi đến tài khoản đã đặt lịch.'); setRevision(v => v + 1);
      } else {
        if (!appointment.qrToken) throw new Error('Lịch chưa có mã tiếp nhận hợp lệ.');
        const accepted = await receptionApi.checkIn(appointment.qrToken);
        setAppointment({ ...appointment, status: 'CHECKED_IN', displayStatus: null });
        if (!detailOnly) {
          setAcceptedCode(accepted.encounterCode);
          setAcceptedPaymentStatus(accepted.consultationPaymentStatus);
        }
        onUpdated?.();
        try { setAppointment(await receptionApi.appointment(appointment.appointmentCode)); }
        catch { /* Keep the confirmed check-in if refreshing the detail fails. */ }
        setNotice(`Đã check-in. Mã lượt khám: ${accepted.encounterCode}.`);
      }
    } catch (e) {
      setError(receptionError(e)); setRevision(v => v + 1);
      try { setAppointment(await receptionApi.appointment(appointment.appointmentCode)); } catch { /* Keep the reviewed details until a successful reload. */ }
    } finally { lock.current = false; setBusy(false); }
  }
  if (!detailOnly && acceptedCode && appointment) return <ReceptionCheckInResult settlement={acceptedSettlement} paymentStatus={acceptedPaymentStatus} code={acceptedCode} queue={appointment.queueNumber} slot={{ specialtyName: appointment.specialtyName ?? '', roomName: appointment.roomName ?? '', roomLocation: appointment.roomLocation, doctorName: appointment.doctorName ?? '', rankName: appointment.rankName }} onNext={() => { setAcceptedSettlement(undefined); setAcceptedCode(null); setAcceptedPaymentStatus(undefined); resetCheckInLookup(''); }} />;
  const lookupControls = <section aria-labelledby="reception-checkin-code-label" className="w-full space-y-4">
      <div className="space-y-2">
        <label id="reception-checkin-code-label" htmlFor="reception-checkin-code" className="block text-sm font-semibold">Mã lịch hẹn</label>
        <AutoSearchBar
          autoFocus
          id="reception-checkin-code"
          aria-label="Mã lịch hẹn"
          aria-controls="reception-lookup-feedback"
          aria-describedby="reception-lookup-feedback"
          placeholder="Nhập hoặc dán mã lịch hẹn..."
          maxLength={100}
          value={reference}
          appliedValue={appliedReference}
          disabled={busy || scanning}
          onValueChange={value => {
            cancelImageRead();
            if (value.trim() === reference.trim()) setReference(value);
            else resetCheckInLookup(value);
          }}
          onSearch={searchReference}
        />
        <p id="reception-lookup-feedback" role="status" className="flex min-h-5 items-center gap-2 text-xs text-slate-600">
          {lookingUp ? <><LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" /> Đang tra cứu lịch hẹn…</> :
            appointment ? <span className="sr-only">Đã tìm thấy lịch hẹn. Vui lòng đối chiếu thông tin bên dưới.</span> :
            reference.trim() && !canSearchReference(reference.trim()) && !lookupFailure ? 'Nhập đầy đủ mã lịch hẹn để tra cứu.' :
            'Hệ thống sẽ tự động tra cứu lịch hẹn.'}
        </p>
        {lookupFailure && (
          <div role={lookupFailure.notFound ? 'status' : 'alert'} className={`rounded-lg p-3 text-sm ${lookupFailure.notFound ? 'bg-slate-50 text-slate-700' : 'bg-rose-50 text-rose-700'}`}>
            {lookupFailure.notFound && <p className="mb-1 font-semibold">Không tìm thấy lịch hẹn</p>}
            <p>{lookupFailure.message}</p>
            {lookupFailure.notFound ? <Link className="mt-2 inline-block font-semibold text-blue-700 underline" href={href('registration')}>Tạo lần khám</Link> :
              <button type="button" className="mt-2 font-semibold underline" onClick={() => void lookupCheckIn(reference.trim(), true)}>Thử lại</button>}
          </div>
        )}
      </div>
      <div className="space-y-2">
        <p className="text-sm text-slate-600">Hoặc sử dụng mã QR</p>
        <div className="grid items-start gap-3 sm:grid-cols-2">
          <button ref={cameraButton} type="button" aria-haspopup="dialog" className={`${receptionQrButton} border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100`} disabled={busy} onClick={() => {
            cancelImageRead();
            resetCheckInLookup('');
            setScanning(true);
          }}>
            <ScanLine aria-hidden="true" className="size-4 shrink-0" />
            Quét QR bằng camera
          </button>
          <ReceptionQrImageUpload key={imageVersion} disabled={busy || scanning} onReadStart={() => resetCheckInLookup('')} onScan={value => {
            if (imageGeneration.current === imageVersion) scanReference(value);
          }} />
        </div>
      </div>
    </section>;
  const content = <div className="space-y-5">
    {changingSpecialty && appointment && <ReceptionSpecialtyChange key={appointment.appointmentId} appointment={appointment} onClose={() => setChangingSpecialty(false)} onChanged={result => { setChangingSpecialty(false); setAppointment(result.appointment); setAcceptedSettlement(result.settlement);setAcceptedCode(result.encounterCode);setAcceptedPaymentStatus(result.settlement?.paymentStatus); setError(''); onUpdated?.(); }} />}
    {scanning && <ReceptionQrScanner onClose={closeScanner} onScan={value => { closeScanner(); scanReference(value); }} />}
    {!detailOnly && pending && <AdminListPanel title="Phân chuyên khoa" headingLevel="h1" className="overflow-visible" icon={<CalendarDays className="size-5" />}
      description="Phân chuyên khoa và phòng khám cho các lịch đang chờ."
      actions={<button type="button" disabled={busy} onClick={() => { setError(''); setRecords(null); setRevision(v => v + 1); }} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-semibold hover:border-slate-400"><RefreshCw aria-hidden="true" className="size-4" />Làm mới</button>}>
      <AdminTable stickyActions label="Lịch hẹn chờ phân chuyên khoa" aria-busy={!records && !error} maxHeight="min(60dvh, 40rem)"><table className="w-full min-w-[960px] text-left text-sm">
        <AdminTableColumns fixedLastColumn widths={[220,160,160,280,180,80]} /><thead><tr>{['Bệnh nhân', 'Mã lịch hẹn', 'Thời gian', 'Lý do khám', 'Trạng thái', 'Thao tác'].map(label => <th key={label} scope="col" className="whitespace-nowrap px-4 py-3">{label}</th>)}</tr></thead>
        <tbody className="divide-y divide-slate-100">
          {!records && !error && <tr><td colSpan={6} className="p-10 text-center"><span role="status">Đang tải lịch chờ…</span></td></tr>}
          {records?.content.length === 0 && <tr><td colSpan={6} className="p-10 text-center text-slate-500">Không có lịch hẹn chờ phân chuyên khoa.</td></tr>}
          {records?.content.map(item => <AdminDetailRow key={item.appointmentId} title="Chi tiết lịch hẹn chờ phân chuyên khoa" disabled={busy} onOpen={() => void lookup(item.appointmentCode)}>
            <td className="px-4 py-4"><p className="font-semibold">{item.patientName || '-'}</p><p className="text-xs text-slate-500">{item.patientCode || '-'}</p></td>
            <td className="px-4 py-4">{item.appointmentCode || '-'}</td><td className="px-4 py-4"><p>{formatDisplayDate(item.appointmentDate)}</p><p className="text-xs text-slate-500">{item.startTime.slice(0, 5)}–{item.endTime.slice(0, 5)}</p></td>
            <td className="px-4 py-4 whitespace-pre-wrap">{item.appointReason || '-'}</td><td className="px-4 py-4"><AppointmentStatusBadge status="PENDING_SPECIALTY" /></td>
            <td className="px-4 py-4 text-center"><AdminTableAction label="Xem chi tiết" icon={<Eye />} disabled={busy} aria-haspopup="dialog" onClick={() => void lookup(item.appointmentCode)} /></td>
          </AdminDetailRow>)}
        </tbody></table></AdminTable>
      {records && <PaginationBar className="px-4 py-3" ariaLabel="Phân trang lịch chờ phân chuyên khoa" currentPage={page + 1} totalPages={records.totalPages} disabled={busy} onPrevious={() => {setRecords(null);setPage(v => v - 1);}} onNext={() => {setRecords(null);setPage(v => v + 1);}} />}
    </AdminListPanel>}

    {detailOnly && lookingUp && <p role="status" className="text-sm text-slate-500">Đang tải chi tiết lịch hẹn…</p>}
    {detailOnly && lookupFailure && <div role="alert" className="text-sm text-rose-700"><p>{lookupFailure.message}</p><button type="button" className="mt-2 font-semibold underline" onClick={() => void lookupCheckIn(initialReference ?? '', true)}>Thử lại</button></div>}
    {edit !== null && appointment && <ReceptionDialog title="Chỉnh sửa thông tin lịch hẹn" onClose={()=>setEdit(null)}><form className="space-y-3" onSubmit={async e=>{e.preventDefault();setBusy(true);try{setAppointment(await editPreviewBooking(appointment.appointmentCode,edit));setNotice('Đã cập nhật lịch hẹn.');setError('');}catch(e){setError(receptionError(e));}finally{setBusy(false);setEdit(null);}}}><label>Lý do khám<textarea className={receptionField} required maxLength={500} value={edit} onChange={e=>setEdit(e.target.value)}/></label><button className={receptionButton} disabled={busy || !edit.trim()}>Lưu thay đổi</button></form></ReceptionDialog>}
    {error && !(pending && appointment) && <p role="alert" className="rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-700">{error}</p>}{<ToastMessage message={notice} onDismiss={()=>setNotice('')}/>}
    {appointment && <AppointmentDetailsContainer popup={pending} onClose={() => { if (busy) return; setAppointment(null); setSlots(null); setSlotId(''); setError(''); }}>
      {pending && error && <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <section id="reception-appointment-details" aria-labelledby="reception-appointment-title" className={pending || detailOnly ? "space-y-5" : "scroll-mt-6 space-y-5 border-t border-slate-200 pt-5"}><div className="flex items-start justify-between gap-4"><h2 id="reception-appointment-title" className="text-lg font-bold">Lịch {appointment.appointmentCode}</h2></div><dl className="grid gap-4 text-sm sm:grid-cols-2">{[['Người khám', appointment.patientName], ['CCCD', appointment.maskedNationalId], ['Điện thoại', appointment.maskedPhone], ['Trạng thái', <AppointmentStatusBadge key="appointment-status" status={appointment.status} displayStatus={appointment.displayStatus} />], ['Cơ sở', appointment.hospitalName], ['Chuyên khoa', appointment.specialtyName], ['Bác sĩ', [appointment.rankName, appointment.doctorName].filter(Boolean).join(' ')], ['Phòng', [appointment.roomName, appointment.roomLocation].filter(Boolean).join(' · ')], ['Ngày và giờ', `${formatDisplayDate(appointment.appointmentDate)} · ${appointment.startTime.slice(0, 5)}–${appointment.endTime?.slice(0, 5) ?? ''}`], ['Số thứ tự', appointment.queueNumber], ['Giá khám', appointment.price == null ? 'Chưa xác định' : money(appointment.price)], ['Email xác nhận', appointment.emailStatus === 'SENT' ? 'Đã gửi' : appointment.emailStatus === 'QUEUED' ? 'Đang chờ gửi / gửi lại' : undefined]].map(([label, value]) => <div key={String(label)}><dt className="text-slate-500">{label}</dt><dd className="mt-1 break-words font-semibold">{value == null || value === '' ? '-' : value}</dd></div>)}</dl><p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm">Lý do khám: {appointment.appointReason}</p>
      {detailOnly && !allowCheckIn && <AppointmentPaymentStatus key={appointment.appointmentId} appointmentId={appointment.appointmentId} appointmentCode={appointment.appointmentCode} status={appointment.status} />}
      {!pending && allowCheckIn && demo && appointment.status==='BOOKED' && <button type="button" className="font-semibold text-blue-700" onClick={()=>setEdit(appointment.appointReason)}>Chỉnh sửa thông tin</button>}
      {!pending && allowCheckIn && appointment.canChangeSpecialty && <button type="button" disabled={busy} className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900" onClick={() => setChangingSpecialty(true)}>Đặt sai chuyên khoa: đổi và tiếp nhận offline</button>}
      <form onSubmit={act} className="space-y-4">{pending && appointment.status === 'PENDING_SPECIALTY' && <><label className="block text-sm font-bold">Phân chuyên khoa và phòng theo khung giờ đã đăng ký<FormSelect label="Phân chuyên khoa và phòng theo khung giờ đã đăng ký" className={receptionField} required value={slotId} disabled={busy} onChange={e => setSlotId(e.target.value)}><option value="">Chọn chuyên khoa, bác sĩ và phòng</option>{slots?.map(s => <option key={s.timeSlotId} value={s.timeSlotId}>{s.specialtyName} · {s.rankName} {s.doctorName} · {s.roomName} · {s.held ? 'Chỗ đã giữ cho lịch này' : `Còn ${s.remainingCapacity} chỗ`}</option>)}</FormSelect></label>{slots?.length === 0 && <p className="text-sm text-amber-800">Chưa có phòng phù hợp còn chỗ trong khung giờ này. Cần liên hệ người đặt để thống nhất phương án khác.</p>}<button type="submit" className={receptionButton} disabled={busy || !slotId}>Xác nhận phân chuyên khoa và gửi email</button></>}
      {!pending && allowCheckIn && <>
        <p className="text-sm text-slate-500">Đối chiếu giấy tờ và thông tin lịch khám trước khi xác nhận tiếp nhận.</p>
        <div className="flex justify-end">
          <button className={receptionButton} type="submit" disabled={busy || !['BOOKED', 'ABSENT'].includes(appointment.status)}>
            {busy ? 'Đang tiếp nhận…' : appointment.status === 'ABSENT' ? 'Check-in lại sau khi lỡ lượt' : 'Xác nhận check-in'}
          </button>
        </div>
      </>}
      </form></section></AppointmentDetailsContainer>}
  </div>;
  return detailOnly || pending ? content : <AdminListPanel title="Check-in lịch hẹn" headingLevel="h1" className="overflow-visible" headerContent={<div className="min-w-0 basis-full">{lookupControls}</div>}>
    <AdminPanelBody>{content}</AdminPanelBody>
  </AdminListPanel>;
}

function AppointmentDetailsContainer({ popup, onClose, children }: { popup: boolean; onClose: () => void; children: ReactNode }) {
  return popup ? <ReceptionDialog title="Chi tiết và phân chuyên khoa" onClose={onClose}>{children}</ReceptionDialog> : <>{children}</>;
}
