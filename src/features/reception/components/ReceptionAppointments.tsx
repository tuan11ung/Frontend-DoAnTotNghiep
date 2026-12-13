'use client';

import { ReceptionBilling } from './ReceptionBilling';

import { formatQueueNumber } from '@/src/shared/utils/queue-number';


import {FormSelect} from '@/src/shared/components/FormSelect';
import {ToastMessage} from '@/src/shared/components/ToastMessage';
import {AutoSearchBar} from '@/src/shared/components/AutoSearchBar';
import {CalendarCheck, Eye, GitBranch, LoaderCircle, ScanLine} from 'lucide-react';

import {AdminListPanel, AdminPanelBody} from '@/src/shared/components/admin-table/AdminListPanel';
import {AdminTable, AdminTableColumns} from '@/src/shared/components/admin-table/AdminTable';
import {AdminDetailRow} from '@/src/shared/components/admin-table/AdminDetailRow';
import {AdminTableAction} from '@/src/shared/components/admin-table/AdminTableAction';
import {DataTablePagination} from '@/src/shared/components/pagination';
import Link from 'next/link';
import {editPreviewBooking} from '../api/reception-preview-api';
import {ReceptionDialog} from './ReceptionDialog';
import {ReceptionQrScanner} from './ReceptionQrScanner';
import {ReceptionQrImageUpload} from './ReceptionQrImageUpload';
import {type FormEvent, type ReactNode, useCallback, useEffect, useRef, useState} from 'react';
import {
    type PendingAppointment,
    type ReceptionAppointment,
    type ReceptionInvoice,
    type SpecialtyTransferQuote
} from '../api/reception-api';
import {useReceptionData} from '../ReceptionDataProvider';
import {type ApiPage, ClinicalApiError} from '@/src/shared/lib/clinical-api';
import {receptionButton, receptionError, receptionField, receptionQrButton} from './reception-ui';
import {money} from '@/src/features/patient-payments/payment.types';
import {ReceptionCheckInResult} from './ReceptionCheckInResult';
import {CarePaymentBadge, type CarePaymentStatus} from '@/src/shared/components/CarePaymentBadge';
import {loadSearchPages} from '@/src/shared/lib/search-pagination';
import {ReceptionSpecialtyChange} from './ReceptionSpecialtyChange';
import { bookingToday } from '@/src/features/booking/utils/booking-dates';
import {formatDisplayDate} from '@/src/shared/utils/date-format';
import {AppointmentStatusBadge} from '@/src/shared/components/AppointmentStatusBadge';

/** Số dòng mặc định của danh sách chờ phân chuyên khoa (giữ như cấu hình cũ). */
const PENDING_PAGE_SIZE = 20;

function canSearchReference(value: string) {
    if (/^LH\d*$/i.test(value)) return value.length >= 20;
    if (/^(?:DEMO:)?AP-?\d*$/i.test(value)) return /\d{4,}$/.test(value);
    return value.length >= 4;
}

function AppointmentPaymentStatus({
                                      appointmentId,
                                      appointmentCode,
                                      status,
                                      price,
                                      onOpenInvoice,
                                      actions,
                                  }: Pick<ReceptionAppointment, 'appointmentId' | 'appointmentCode' | 'status' | 'price'> & {
    onOpenInvoice?: (id: number) => void;
    actions?: ReactNode;
}) {
    const {api, href} = useReceptionData();
    const [payment, setPayment] = useState<{
        status: CarePaymentStatus | 'error';
        invoiceId?: number;
        checkedIn?: boolean
    } | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        const {signal} = controller;
        loadSearchPages(page => api.invoices(appointmentCode, page, {signal}), signal).then(invoices => {
            if (signal.aborted) return;
            const matched = invoices.filter(invoice =>
                (invoice.appointmentId === appointmentId || invoice.appointmentCode === appointmentCode) &&
                invoice.kind !== 'PARACLINICAL',
            );
            const invoice = matched.find(item => item.status === 'UNPAID')
                ?? matched.find(item => item.status === 'PAID') ?? matched[0];
            setPayment(invoice ? {
                status: invoice.status,
                invoiceId: invoice.id,
                checkedIn: invoice.encounterId != null
            } : {status: 'NOT_BILLED'});
        }).catch(() => {
            if (!signal.aborted) setPayment({status: 'error'});
        });
        return () => controller.abort();
    }, [api, appointmentCode, appointmentId]);

    const checkedIn = payment?.checkedIn && (status === 'CHECKED_IN' || status === 'COMPLETED');
    const invoiceAction = checkedIn && payment?.invoiceId !== undefined ? (
        onOpenInvoice
            ? <button type="button" className={`${receptionButton} inline-flex min-h-11 items-center justify-center mc-button-text`} onClick={() => onOpenInvoice(payment.invoiceId!)}>{payment.status === 'UNPAID' ? 'Thu tiền khám' : 'Xem hóa đơn'}</button>
            : <Link className={`${receptionButton} inline-flex min-h-11 items-center justify-center mc-button-text`} href={href('checkout', {invoiceId: String(payment.invoiceId)})}>{payment.status === 'UNPAID' ? 'Thanh toán' : 'Xem hóa đơn'}</Link>
    ) : null;

    return <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 text-sm">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <p className="mc-form-label font-semibold text-slate-900">Giá khám <span
                className="ml-2 mc-dialog-title font-semibold tabular-nums text-slate-900">{price == null ? 'Chưa xác định' : money(price)}</span>
            </p>
            <div
                aria-live="polite">{payment === null ? 'Đang kiểm tra…' : payment.status === 'error' ? 'Không tải được trạng thái' :
                <CarePaymentBadge soft status={payment.status}/>}</div>
            {payment?.status === 'UNPAID' && !checkedIn &&
                <p className="basis-full mc-caption text-slate-600">Cần check-in trước khi thu tiền.</p>}
        </div>
        {(actions || invoiceAction) && (
            <div className="ml-auto flex flex-wrap items-center justify-end gap-2.5">
                {actions}
                {invoiceAction}
            </div>
        )}
    </div>;
}

export function ReceptionAppointments({
                                          pending,
                                          initialReference,
                                          detailOnly = false,
                                          allowCheckIn = true,
                                          onUpdated,
                                          onBusyChange,
                                          onDetailChange,
                                          onInvoiceChange,
                                          onInvoiceViewChange,
                                          onLookupResult,
                                          onCloseDetail,
                                      }: {
    pending: boolean; initialReference?: string; detailOnly?: boolean; allowCheckIn?: boolean;
    onUpdated?: () => void; onBusyChange?: (busy: boolean) => void;
    onDetailChange?: (appointment: ReceptionAppointment) => void;
    onInvoiceChange?: (invoice: ReceptionInvoice | null) => void;
    onInvoiceViewChange?: (open: boolean) => void;
    onLookupResult?: (code: string) => void;
    onCloseDetail?: () => void;
}) {
    const {api: receptionApi, demo, href} = useReceptionData();
    const [paymentInvoiceId, setPaymentInvoiceId] = useState<number | null>(null);
    const [paymentRevision, setPaymentRevision] = useState(0);
    const [reference, setReference] = useState('');
    const [appointment, setAppointment] = useState<ReceptionAppointment | null>(null);
    useEffect(() => {
        if (appointment) onDetailChange?.(appointment);
    }, [appointment, onDetailChange]);
    const [records, setRecords] = useState<ApiPage<PendingAppointment> | null>(null);
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(PENDING_PAGE_SIZE);
    const [revision, setRevision] = useState(0);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [specialties, setSpecialties] = useState<{ id: number; name: string }[] | null>(null);
    const [assignmentSpecialtyId, setAssignmentSpecialtyId] = useState('');
    const [notice, setNotice] = useState('');
    const [edit, setEdit] = useState<string | null>(null);
    const [changingSpecialty, setChangingSpecialty] = useState(false);
    const lock = useRef(false);
    const lookupController = useRef<AbortController>(null);
    const currentReference = useRef('');
    const lastLookup = useRef('');
    const [appliedReference, setAppliedReference] = useState('');
    const [lookingUp, setLookingUp] = useState(Boolean(initialReference));
    const [patientInfo, setPatientInfo] = useState<{ id: number; dob: string; insuranceNo?: string } | null>(null);
    useEffect(() => {
        if (!appointment || !detailOnly) return;
        const controller = new AbortController();
        receptionApi.patients(appointment.patientName, controller.signal).then(patients => {
            if (!controller.signal.aborted) setPatientInfo(patients.find(patient => patient.id === appointment.patientId) ?? null);
        }).catch(() => {
        });
        return () => controller.abort();
    }, [appointment, detailOnly, receptionApi]);
    const birthDate = patientInfo?.id === appointment?.patientId ? patientInfo?.dob : undefined;
    const birth = birthDate ? new Date(`${birthDate.slice(0, 10)}T00:00:00`) : null;
    const today = new Date();
    const age = birth && Number.isFinite(birth.getTime()) && birth <= today
        ? today.getFullYear() - birth.getFullYear() - Number(today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate()))
        : null;
    const [lookupFailure, setLookupFailure] = useState<{ notFound: boolean; message: string } | null>(null);
    const imageGeneration = useRef(0);
    const [imageVersion, setImageVersion] = useState(0);
    const [acceptedSettlement, setAcceptedSettlement] = useState<SpecialtyTransferQuote>();
    const [acceptedCode, setAcceptedCode] = useState<string | null>(null);
    const [acceptedPaymentStatus, setAcceptedPaymentStatus] = useState<CarePaymentStatus>();
    const [scanning, setScanning] = useState(false);
    const cameraButton = useRef<HTMLButtonElement>(null);
    useEffect(() => () => lookupController.current?.abort(), []);
    useEffect(() => {
        if (!pending) return;
        const controller = new AbortController();
        receptionApi.pending(page, controller.signal, size).then(data => {
            if (controller.signal.aborted) return;
            // Trang hiện tại không còn dữ liệu (vừa phân hết dòng cuối): quay về trang đầu.
            if (page > 0 && page >= Math.max(1, data.totalPages)) {
                setPage(0);
                return;
            }
            setRecords(data);
        }).catch(e => {
            if (!controller.signal.aborted) setError(receptionError(e));
        });
        return () => controller.abort();
    }, [page, size, revision, pending, receptionApi]);
    // Đang tải khi chưa có dữ liệu, hoặc dữ liệu đang giữ thuộc trang/số dòng khác với lựa chọn hiện tại.
    const pendingLoading = !error && (records === null || records.page !== page || records.size !== size);
    useEffect(() => {
        if (!pending || appointment?.status !== 'PENDING_SPECIALTY') return;
        const controller = new AbortController();
        receptionApi.specialties(controller.signal).then(data => {
            if (!controller.signal.aborted) setSpecialties(data);
        }).catch(e => {
            if (!controller.signal.aborted) setError(receptionError(e));
        });
        return () => controller.abort();
    }, [appointment, pending, receptionApi]);

    async function lookup(value: string) {
        if (lock.current) return;
        lock.current = true;
        setBusy(true);
        setError('');
        setNotice('');
        setSpecialties(null);
        setAssignmentSpecialtyId('');
        try {
            setAppointment(await receptionApi.appointment(value.trim()));
        } catch (e) {
            setAppointment(null);
            setError(receptionError(e));
        } finally {
            lock.current = false;
            setBusy(false);
        }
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
            if (!controller.signal.aborted) {
                if (onLookupResult) onLookupResult(result.appointmentCode);
                else setAppointment(result);
            }
        } catch (cause) {
            if (controller.signal.aborted) return;
            const notFound = cause instanceof ClinicalApiError ? cause.status === 404 :
                demo && cause instanceof Error && cause.message.startsWith('Không tìm thấy lịch hẹn');
            const message = notFound ? 'Vui lòng kiểm tra lại mã lịch hẹn hoặc sử dụng mã QR của bệnh nhân.' :
                cause instanceof TypeError ? 'Không thể kết nối để tra cứu lịch hẹn. Vui lòng thử lại.' :
                    cause instanceof ClinicalApiError && (cause.status === 401 || cause.status === 403) ? 'Phiên đăng nhập đã hết hạn hoặc tài khoản chưa có quyền tra cứu.' :
                        'Tra cứu lịch hẹn thất bại. Vui lòng thử lại.';
            setLookupFailure({notFound, message});
        } finally {
            if (!controller.signal.aborted) {
                lookupController.current = null;
                setLookingUp(false);
            }
        }
    }, [demo, receptionApi, onLookupResult]);
    useEffect(() => {
        if (!initialReference) return;
        const controller = new AbortController();
        currentReference.current = initialReference;
        lastLookup.current = initialReference;
        receptionApi.appointment(initialReference, controller.signal).then(result => {
            if (!controller.signal.aborted) setAppointment(result);
        }).catch(cause => {
            if (!controller.signal.aborted) setLookupFailure({notFound: false, message: receptionError(cause)});
        }).finally(() => {
            if (!controller.signal.aborted) setLookingUp(false);
        });
        return () => controller.abort();
    }, [initialReference, receptionApi]);
    useEffect(() => {
        onBusyChange?.(busy);
    }, [busy, onBusyChange]);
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
        lock.current = true;
        setBusy(true);
        setError('');
        try {
            if (pending) {
                const updated = await receptionApi.assign(appointment.appointmentId, Number(assignmentSpecialtyId));
                setAppointment(updated);
                if (demo) {
                    setNotice('Đã phân chuyên khoa trong dữ liệu demo. Không gửi email thật.');
                } else if (updated.emailStatus) {
                    setNotice('Đã phân chuyên khoa. Email xác nhận đang được gửi đến tài khoản đã đặt lịch.');
                } else {
                    setNotice('Đã phân chuyên khoa. Tài khoản đặt lịch không có email nên không gửi thư xác nhận.');
                }
                setRevision(v => v + 1);
            } else {
                if (!appointment.qrToken) throw new Error('Lịch chưa có mã tiếp nhận hợp lệ.');
                const accepted = await receptionApi.checkIn(appointment.qrToken);
                let checkedInAppointment: ReceptionAppointment = {...appointment, status: 'CHECKED_IN', displayStatus: null};

                if (!detailOnly) {
                    setAppointment(checkedInAppointment);
                    setAcceptedCode(accepted.encounterCode);
                    setAcceptedPaymentStatus(accepted.consultationPaymentStatus);
                }
                onUpdated?.();
                try {
                    checkedInAppointment = await receptionApi.appointment(appointment.appointmentCode);
                } catch { /* Keep the confirmed check-in if refreshing the detail fails. */
                }
                // Tìm hóa đơn trước khi đổi giao diện, để modal chuyển thẳng sang hóa đơn.
                let unpaidInvoiceId: number | null = null;
                if (detailOnly && accepted.consultationPaymentStatus !== 'PAID') {
                    try {
                        let invoiceId = accepted.consultationInvoiceId;
                        if (invoiceId == null) {
                            const invoices = await loadSearchPages(page => receptionApi.invoices(appointment.appointmentCode, page));
                            invoiceId = invoices.find(invoice =>
                                (invoice.appointmentId === appointment.appointmentId || invoice.appointmentCode === appointment.appointmentCode)
                                && invoice.kind !== 'PARACLINICAL' && invoice.status === 'UNPAID')?.id;
                        }
                        if (invoiceId != null) {
                            const invoice = await receptionApi.invoice(invoiceId);
                            if (invoice.invoice.status === 'UNPAID') {
                                unpaidInvoiceId = invoiceId;
                            }
                        }
                    } catch {
                        setError('Đã check-in thành công nhưng chưa tải được hóa đơn. Vui lòng mở lại phần viện phí để thử lại.');
                    }
                }
                // React gộp các lần set state liền nhau thành một lần vẽ lại.
                setAppointment(checkedInAppointment);
                setNotice(`Đã check-in. Mã lượt khám: ${accepted.encounterCode}.`);
                setPaymentInvoiceId(unpaidInvoiceId);
            }
        } catch (e) {
            let message = receptionError(e);
            // Server báo hết chỗ: chuyên khoa vừa chọn không còn slot hợp lệ trong khung giờ đã đặt.
            if (pending && e instanceof ClinicalApiError && e.code === 'APPOINTMENT_SLOT_UNAVAILABLE') {
                message = 'Chuyên khoa này không còn chỗ trong khung giờ người bệnh đã đặt. Vui lòng chọn chuyên khoa khác.';
            }
            setError(message);
            setRevision(v => v + 1);
            try {
                setAppointment(await receptionApi.appointment(appointment.appointmentCode));
            } catch { /* Keep the reviewed details until a successful reload. */
            }
        } finally {
            lock.current = false;
            setBusy(false);
        }
    }

    useEffect(() => {
        onInvoiceViewChange?.(detailOnly && paymentInvoiceId !== null);
    }, [detailOnly, paymentInvoiceId, onInvoiceViewChange]);

    if (detailOnly && paymentInvoiceId !== null) {
        return <ReceptionBilling
            embeddedInvoiceId={paymentInvoiceId}
            onInvoiceChange={onInvoiceChange}
            onBusyChange={onBusyChange}
            onReturn={() => {
                onBusyChange?.(false);
                if (onCloseDetail) { onCloseDetail(); return; }
                setPaymentInvoiceId(null);
                setPaymentRevision(value => value + 1);
            }}
            onPaid={() => {
                onBusyChange?.(false);
                setPaymentInvoiceId(null);
                setPaymentRevision(value => value + 1);
                setNotice('Đã thanh toán tiền khám.');
                onUpdated?.();
            }}
        />;
    }
    if (!detailOnly && acceptedCode && appointment) return <ReceptionCheckInResult settlement={acceptedSettlement}
                                                                                   paymentStatus={acceptedPaymentStatus}
                                                                                   code={acceptedCode}
                                                                                   queue={appointment.queueNumber}
                                                                                   slot={{
                                                                                       specialtyName: appointment.specialtyName ?? '',
                                                                                       roomName: appointment.roomName ?? '',
                                                                                       roomLocation: appointment.roomLocation,
                                                                                       doctorName: appointment.doctorName ?? '',
                                                                                       rankName: appointment.rankName
                                                                                   }} onNext={() => {
        setAcceptedSettlement(undefined);
        setAcceptedCode(null);
        setAcceptedPaymentStatus(undefined);
        resetCheckInLookup('');
    }}/>;
    const lookupControls = <section aria-label="Tra cứu lịch hẹn bằng QR" className="w-full space-y-4">
        <div className="space-y-2">
            {!onLookupResult && <>
            <label id="reception-checkin-code-label" htmlFor="reception-checkin-code"
                   className="block text-sm font-semibold">Mã lịch hẹn</label>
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
            <p id="reception-lookup-feedback" role="status"
               className="flex min-h-5 items-center gap-2 text-xs text-slate-600">
                {lookingUp ? <><LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin"/> Đang tra
                        cứu lịch hẹn…</> :
                    appointment ?
                        <span className="sr-only">Đã tìm thấy lịch hẹn. Vui lòng đối chiếu thông tin bên dưới.</span> :
                        reference.trim() && !canSearchReference(reference.trim()) && !lookupFailure ? 'Nhập đầy đủ mã lịch hẹn để tra cứu.' :
                            'Hệ thống sẽ tự động tra cứu lịch hẹn.'}
            </p>
            </>}
            {onLookupResult && lookingUp && <p role="status" className="flex items-center gap-2 text-sm text-slate-600"><LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />Đang tra cứu lịch hẹn…</p>}
            {lookupFailure && (
                <div role={lookupFailure.notFound ? 'status' : 'alert'}
                     className={`rounded-lg p-3 text-sm ${lookupFailure.notFound ? 'bg-slate-50 text-slate-700' : 'bg-rose-50 text-rose-700'}`}>
                    {lookupFailure.notFound && <p className="mb-1 font-semibold">Không tìm thấy lịch hẹn</p>}
                    <p>{lookupFailure.message}</p>
                    {lookupFailure.notFound ? <Link className="mt-2 inline-block font-semibold text-primary underline"
                                                    href={href('registration')}>Tạo lần khám</Link> :
                        <button type="button" className="mt-2 font-semibold underline"
                                onClick={() => void lookupCheckIn(reference.trim(), true)}>Thử lại</button>}
                </div>
            )}
        </div>
        <div className="space-y-2">
            {!onLookupResult && <p className="text-sm text-slate-600">Hoặc sử dụng mã QR</p>}
            <div className="grid items-start gap-3 sm:grid-cols-2">
                <button ref={cameraButton} type="button" aria-haspopup="dialog"
                        className={`${receptionQrButton} border-tint-border bg-tint text-primary-pressed hover:bg-tint-border`}
                        disabled={busy} onClick={() => {
                    cancelImageRead();
                    resetCheckInLookup('');
                    setScanning(true);
                }}>
                    <ScanLine aria-hidden="true" className="size-4 shrink-0"/>
                    Quét QR bằng camera
                </button>
                <ReceptionQrImageUpload key={imageVersion} disabled={busy || scanning}
                                        onReadStart={() => resetCheckInLookup('')} onScan={value => {
                    if (imageGeneration.current === imageVersion) scanReference(value);
                }}/>
            </div>
        </div>
    </section>;
    const content = <div className={!detailOnly && pending ? 'min-w-0 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col' : 'space-y-5'}>
        {changingSpecialty && appointment &&
            <ReceptionSpecialtyChange key={appointment.appointmentId} appointment={appointment}
                                      onClose={() => setChangingSpecialty(false)} onChanged={result => {
                setChangingSpecialty(false);
                setAppointment(result.appointment);
                setError('');
                if (result.encounterCode) {
                    setAcceptedSettlement(result.settlement);
                    setAcceptedCode(result.encounterCode);
                    setAcceptedPaymentStatus(result.settlement?.paymentStatus);
                } else {
                    // Moved to a later day: still an online booking, checked in on that day.
                    const moved = result.appointment;
                    let specialtyName = moved.specialtyName;
                    if (!specialtyName) {
                        specialtyName = 'chuyên khoa mới';
                    }
                    let emailNote = 'Chưa có email xác nhận mới được gửi, vui lòng báo lại bệnh nhân thông tin lịch mới.';
                    if (demo) {
                        emailNote = 'Dữ liệu demo không gửi email thật.';
                    } else if (moved.emailStatus === 'QUEUED') {
                        // QUEUED nghĩa là thư mới vừa được xếp hàng; SENT chỉ là thư cũ đã gửi trước đó.
                        emailNote = 'Email xác nhận kèm mã QR mới đang được gửi cho bệnh nhân.';
                    }
                    setNotice(`Đã chuyển lịch sang ${specialtyName}, ngày ${formatDisplayDate(moved.appointmentDate)} ${moved.startTime.slice(0, 5)}. ${emailNote}`);
                }
                onUpdated?.();
            }}/>}
        {scanning && <ReceptionQrScanner onClose={closeScanner} onScan={value => {
            closeScanner();
            scanReference(value);
        }}/>}
        {!detailOnly && pending &&
            <AdminListPanel appointmentListLayout title="Phân chuyên khoa" headingLevel="h1"
                            icon={<GitBranch className="size-5"/>}>
                {error && !appointment && <div role="alert" className="space-y-2 p-5 text-sm text-rose-700"><p>{error}</p>
                    <button type="button" disabled={busy} className="font-semibold underline" onClick={() => {
                        setError('');
                        setRecords(null);
                        setRevision(v => v + 1);
                    }}>Thử tải lại</button>
                </div>}
                <div className="flex min-h-0 min-w-0 flex-1 flex-col px-5 pb-4 sm:px-6">
                <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden border border-slate-200">
                <AdminTable stickyActions label="Lịch hẹn chờ phân chuyên khoa" aria-busy={pendingLoading}
                            maxHeight="min(60dvh, 40rem)" className="lg:min-h-32 lg:max-h-none!">
                    <table className="w-full min-w-[960px] text-left text-sm">
                        <AdminTableColumns fixedLastColumn widths={[220, 160, 160, 280, 180, 80]}/>
                        <thead className="text-slate-600">
                        <tr>{['Bệnh nhân', 'Mã lịch hẹn', 'Thời gian', 'Lý do khám', 'Trạng thái', 'Thao tác'].map(label =>
                            <th key={label} scope="col" className="whitespace-nowrap px-4 py-3 font-semibold">{label}</th>)}</tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                        {!records && !error && <tr>
                            <td colSpan={6} className="p-10 text-center"><span role="status">Đang tải lịch chờ…</span>
                            </td>
                        </tr>}
                        {records?.content.length === 0 && <tr>
                            <td colSpan={6} className="p-10 text-center text-slate-500">Không có lịch hẹn chờ phân
                                chuyên khoa.
                            </td>
                        </tr>}
                        {records?.content.map(item => <AdminDetailRow key={item.appointmentId}
                                                                      title="Chi tiết lịch hẹn chờ phân chuyên khoa"
                                                                      disabled={busy}
                                                                      onOpen={() => void lookup(item.appointmentCode)}>
                            <td className="px-4 py-4"><p className="font-semibold">{item.patientName || '-'}</p><p
                                className="mc-caption text-slate-600">{item.patientCode || '-'}</p></td>
                            <td className="px-4 py-4">{item.appointmentCode || '-'}</td>
                            <td className="px-4 py-4"><p>{formatDisplayDate(item.appointmentDate)}</p><p
                                className="mc-caption text-slate-600">{item.startTime.slice(0, 5)}–{item.endTime.slice(0, 5)}</p>
                            </td>
                            <td className="px-4 py-4 whitespace-pre-wrap">{item.appointReason || '-'}</td>
                            <td className="px-4 py-4"><AppointmentStatusBadge soft status="PENDING_SPECIALTY"/></td>
                            <td className="px-4 py-4 text-center"><AdminTableAction label="Xem chi tiết" icon={<Eye/>}
                                                                                    disabled={busy}
                                                                                    aria-haspopup="dialog"
                                                                                    onClick={() => void lookup(item.appointmentCode)}/>
                            </td>
                        </AdminDetailRow>)}
                        </tbody>
                    </table>
                </AdminTable>
                </div>
                {records && <DataTablePagination pageIndex={page} pageSize={size} totalRecords={records.totalElements}
                                                 disabled={busy || pendingLoading} onPageChange={setPage}
                                                 onPageSizeChange={value => {
                                                     setSize(value);
                                                     setPage(0);
                                                 }}
                                                 recordLabel="lịch hẹn" ariaLabel="Phân trang lịch chờ phân chuyên khoa"
                                                 className="mt-4 rounded-none border-t-0 px-0! py-0!"/>}
                </div>
            </AdminListPanel>}

        {detailOnly && lookingUp && <p role="status" className="text-sm text-slate-500">Đang tải chi tiết lịch hẹn…</p>}
        {detailOnly && lookupFailure &&
            <div role="alert" className="text-sm text-rose-700"><p>{lookupFailure.message}</p>
                <button type="button" className="mt-2 font-semibold underline"
                        onClick={() => void lookupCheckIn(initialReference ?? '', true)}>Thử lại
                </button>
            </div>}
        {edit !== null && appointment &&
            <ReceptionDialog title="Chỉnh sửa thông tin lịch hẹn" onClose={() => setEdit(null)}>
                <form className="space-y-3" onSubmit={async e => {
                    e.preventDefault();
                    setBusy(true);
                    try {
                        setAppointment(await editPreviewBooking(appointment.appointmentCode, edit));
                        setNotice('Đã cập nhật lịch hẹn.');
                        setError('');
                    } catch (e) {
                        setError(receptionError(e));
                    } finally {
                        setBusy(false);
                        setEdit(null);
                    }
                }}><label>Lý do khám<textarea className={receptionField} required maxLength={500} value={edit}
                                              onChange={e => setEdit(e.target.value)}/></label>
                    <button className={receptionButton} disabled={busy || !edit.trim()}>Lưu thay đổi</button>
                </form>
            </ReceptionDialog>}
        {error && !pending && <p role="alert"
                                 className="rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-700">{error}</p>}{
        <ToastMessage message={notice} onDismiss={() => setNotice('')}/>}
        {appointment && <AppointmentDetailsContainer popup={pending} onClose={() => {
            if (busy) return;
            setAppointment(null);
            setSpecialties(null);
            setAssignmentSpecialtyId('');
            setError('');
        }}>
            {pending && error && <p role="alert"
                                    className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
            <section id="reception-appointment-details" aria-label="Thông tin chi tiết lịch hẹn"
                     className={pending || detailOnly ? "space-y-5" : "scroll-mt-6 space-y-5 border-t border-slate-200 pt-5"}>{detailOnly ? <>
                <div className="grid gap-6 md:grid-cols-[2fr_3fr]">
                    <section aria-label="Thông tin bệnh nhân" className="space-y-3">
                        <h3 className="mc-card-heading font-semibold text-slate-900">Thông tin bệnh nhân</h3>
                        <dl className="space-y-3 text-sm leading-5">{[
                            ['Họ tên', appointment.patientName],
                            ['Ngày sinh', birthDate ? `${formatDisplayDate(birthDate)}${age === null ? '' : ` (${age} tuổi)`}` : undefined],
                            ['CCCD', appointment.maskedNationalId],
                            ['Điện thoại', appointment.maskedPhone],
                            ['Số thẻ BHYT', patientInfo?.id === appointment.patientId ? patientInfo.insuranceNo : undefined],
                            ['Email xác nhận', appointment.emailStatus === 'SENT' ? 'Đã gửi' : appointment.emailStatus === 'QUEUED' ? 'Đang chờ gửi / gửi lại' : undefined]].map(([label, value]) =>
                            <div key={label} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-3">
                                <dt className="mc-body font-normal text-slate-600">{label}</dt>
                                <dd className={`min-w-0 break-words mc-body font-medium ${value ? 'text-slate-800' : 'font-normal text-slate-600'}`}>{value || 'Chưa cập nhật'}</dd>
                            </div>)}</dl>
                    </section>
                    <section aria-label="Thông tin lịch khám"
                             className="grid min-w-0 grid-cols-[minmax(0,1fr)_5.5rem] content-start items-start gap-x-4 gap-y-3 md:border-l md:border-slate-200 md:pl-6">
                        <h3 className="mc-card-heading font-semibold text-slate-900">Thông tin lịch khám</h3>
                        <div aria-label="Số thứ tự khám" className="col-start-2 row-start-1 row-span-2 rounded-xl border border-tint-border bg-tint px-2 py-3 text-center">
                            <p className="mc-caption font-semibold text-primary-pressed">Số thứ tự</p>
                            <p className="mt-2 text-4xl font-extrabold leading-none tabular-nums text-primary">{formatQueueNumber(appointment.queueNumber, '—')}</p>
                        </div>
                        <dl className="col-start-1 row-start-2 space-y-3 text-sm leading-5">{[
                            ['Ngày khám', formatDisplayDate(appointment.appointmentDate)],
                            ['Khung giờ', `${appointment.startTime.slice(0, 5)} – ${appointment.endTime?.slice(0, 5) ?? ''}`],
                            ['Hình thức khám', appointment.serviceType === 'BHYT' ? 'BHYT' : appointment.serviceType === 'SERVICE' ? 'Dịch vụ' : undefined],
                            ['Chuyên khoa', appointment.specialtyName],
                            ['Bác sĩ', [appointment.rankName, appointment.doctorName].filter(Boolean).join(' ')],
                            ['Phòng', [appointment.roomName, appointment.roomLocation].filter(Boolean).join(' · ')]].map(([label, value]) =>
                            <div key={String(label)}
                                 className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-3">
                                <dt className="mc-body font-normal text-slate-600">{label}</dt>
                                <dd className={`min-w-0 whitespace-pre-wrap break-words mc-body font-medium ${value == null || value === '' ? 'font-normal text-slate-600' : 'text-slate-800'}`}>{value == null || value === '' ? 'Chưa cập nhật' : value}</dd>
                            </div>)}
                        </dl>
                        <dl className="col-span-2 min-w-0 space-y-1">
                            <dt className="mc-body font-normal text-slate-600">Lý do khám</dt>
                            <dd className={`whitespace-pre-wrap mc-body font-medium [overflow-wrap:anywhere] ${appointment.appointReason ? 'text-slate-800' : 'font-normal text-slate-600'}`}>
                                {appointment.appointReason || 'Chưa cập nhật'}
                            </dd>
                        </dl>
                    </section>
                </div>
            </> : <>
                <div className="flex items-start justify-between gap-4"><h2 id="reception-appointment-title"
                                                                            className="mc-dialog-title font-bold">Lịch {appointment.appointmentCode}</h2>
                </div>
                <dl className="grid gap-4 text-sm sm:grid-cols-2">{[['Người khám', appointment.patientName], ['CCCD', appointment.maskedNationalId], ['Điện thoại', appointment.maskedPhone], ['Trạng thái',
                    <AppointmentStatusBadge soft key="appointment-status" status={appointment.status}
                                            displayStatus={appointment.displayStatus}/>], ['Cơ sở', appointment.hospitalName], ['Chuyên khoa', appointment.specialtyName], ['Bác sĩ', [appointment.rankName, appointment.doctorName].filter(Boolean).join(' ')], ['Phòng', [appointment.roomName, appointment.roomLocation].filter(Boolean).join(' · ')], ['Ngày và giờ', `${formatDisplayDate(appointment.appointmentDate)} · ${appointment.startTime.slice(0, 5)}–${appointment.endTime?.slice(0, 5) ?? ''}`], ['Số thứ tự', formatQueueNumber(appointment.queueNumber)], ['Giá khám', appointment.price == null ? 'Chưa xác định' : money(appointment.price)], ['Email xác nhận', appointment.emailStatus === 'SENT' ? 'Đã gửi' : appointment.emailStatus === 'QUEUED' ? 'Đang chờ gửi / gửi lại' : undefined]].map(([label, value]) =>
                    <div key={String(label)}>
                        <dt className="text-slate-500">{label}</dt>
                        <dd className="mt-1 break-words font-semibold">{value == null || value === '' ? '-' : value}</dd>
                    </div>)}</dl>
            </>}{!(detailOnly) &&
                <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm">Lý do
                    khám: {appointment.appointReason}</p>}
                {detailOnly && (
                    <form onSubmit={act}>
                        <AppointmentPaymentStatus
                            key={`${appointment.appointmentId}:${paymentRevision}:${appointment.status}`}
                            onOpenInvoice={setPaymentInvoiceId}
                            appointmentId={appointment.appointmentId}
                            appointmentCode={appointment.appointmentCode}
                            status={appointment.status}
                            price={appointment.price}
                            actions={!pending && allowCheckIn ? <>
                                {demo && appointment.status === 'BOOKED' && (
                                    <button
                                        type="button"
                                        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 mc-button-text font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed"
                                        onClick={() => setEdit(appointment.appointReason)}
                                    >
                                        Chỉnh sửa thông tin
                                    </button>
                                )}
                                {appointment.canChangeSpecialty && appointment.status === 'BOOKED' && (
                                    <button
                                        type="button"
                                        disabled={busy}
                                        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 mc-button-text font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed disabled:opacity-50"
                                        onClick={() => setChangingSpecialty(true)}
                                    >
                                        Đổi chuyên khoa
                                    </button>
                                )}
                                {['BOOKED', 'ABSENT'].includes(appointment.status) && (
                                    <button
                                        className={`${receptionButton} inline-flex min-h-11 items-center justify-center mc-button-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed`}
                                        type="submit"
                                        disabled={busy || appointment.appointmentDate !== bookingToday()}
                                    >
                                        {busy ? 'Đang tiếp nhận…' : appointment.status === 'ABSENT' ? 'Check-in lại sau khi lỡ lượt' : 'Xác nhận check-in'}
                                    </button>
                                )}
                            </> : undefined}
                        />
                    </form>
                )}
                {!detailOnly && !pending && allowCheckIn && demo && appointment.status === 'BOOKED' &&
                    <button type="button" className="font-semibold text-primary"
                            onClick={() => setEdit(appointment.appointReason)}>Chỉnh sửa thông tin</button>}
                {!detailOnly && !pending && allowCheckIn && appointment.canChangeSpecialty && appointment.status === 'BOOKED' && <button type="button" disabled={busy}
                                                                                       className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 mc-button-text font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed disabled:opacity-50"
                                                                                       onClick={() => setChangingSpecialty(true)}>
                    Đổi chuyên khoa</button>}
                {(!detailOnly || pending) && <form onSubmit={act} className="space-y-4">{pending && appointment.status === 'PENDING_SPECIALTY' && <>
                    <label className="block text-sm font-bold">Chuyên khoa
                        <FormSelect label="Chuyên khoa phân công" className={receptionField} required
                                    value={assignmentSpecialtyId} disabled={busy || specialties === null}
                                    onChange={e => {
                                        setAssignmentSpecialtyId(e.target.value);
                                        setError('');
                                    }}>
                            <option value="">Chọn chuyên khoa</option>
                            {specialties !== null && specialties.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                        </FormSelect>
                    </label>
                    <p className="text-sm text-slate-600">Hệ thống sẽ phân phòng và bác sĩ trong khung giờ đã đặt.</p>
                    {specialties !== null && specialties.length === 0 && (
                        <p className="text-sm text-amber-800">Cơ sở chưa có chuyên khoa nào đang hoạt động.</p>
                    )}
                    <button type="submit" className={receptionButton} disabled={busy || !assignmentSpecialtyId}>Xác nhận phân chuyên khoa
                    </button>
                </>}
                    {!detailOnly && !pending && allowCheckIn && ['BOOKED', 'ABSENT'].includes(appointment.status) && <>
                        <p className="text-sm text-slate-500">Đối chiếu giấy tờ và thông tin lịch khám trước khi xác
                            nhận tiếp nhận.</p>
                        <div className="flex justify-end">
                            <button className={receptionButton} type="submit"
                                    disabled={busy || !['BOOKED', 'ABSENT'].includes(appointment.status) || appointment.appointmentDate !== bookingToday()}>
                                {busy ? 'Đang tiếp nhận…' : appointment.status === 'ABSENT' ? 'Check-in lại sau khi lỡ lượt' : 'Xác nhận check-in'}
                            </button>
                        </div>
                    </>}
                </form>}
            </section>
        </AppointmentDetailsContainer>}
    </div>;
    if (onLookupResult) return <>{lookupControls}{content}</>;
    return detailOnly || pending ? content :
        <AdminListPanel headerDivider={false} compactHeaderBottom title="Check-in lịch hẹn" headingLevel="h1"
                        icon={<CalendarCheck className="size-5"/>} className="overflow-visible"
                        headerContent={<div className="min-w-0 basis-full">{lookupControls}</div>}>
            <AdminPanelBody>{content}</AdminPanelBody>
        </AdminListPanel>;
}

function AppointmentDetailsContainer({popup, onClose, children}: {
    popup: boolean;
    onClose: () => void;
    children: ReactNode
}) {
    return popup ? <ReceptionDialog title="Chi tiết và phân chuyên khoa"
                                    onClose={onClose}>{children}</ReceptionDialog> : <>{children}</>;
}
