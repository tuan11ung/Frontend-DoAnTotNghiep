'use client';

import { RefreshCw } from 'lucide-react';
import { FormSelect } from '@/src/shared/components/FormSelect';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useReceptionData } from '../ReceptionDataProvider';
import type { ReceptionAppointment, ReceptionSlot, ReceptionSpecialtyChangeResult, SpecialtyTransferQuote } from '../api/reception-api';
import { ReceptionDialog } from './ReceptionDialog';
import { receptionButton, receptionError } from './reception-ui';
import { CareCostBreakdown } from '@/src/shared/components/CareCostBreakdown';
import { money } from '@/src/features/patient-payments/payment.types';
import { BookingCalendar } from '@/src/features/booking/components/BookingCalendar';
import { BookingSlotGrid } from '@/src/features/booking/components/BookingSlotGrid';
import { getStoredAuthSession } from '@/src/features/auth/auth-storage';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { businessClock, canChooseWindow, groupReceptionSlots, isBookable, loadAvailableDates, toSlotOptions } from '../utils/reception-slot-windows';

/** The slot a time window is assigned to: the doctor and room with the most free places. */
function pickSlot(slots: ReceptionSlot[]) {
  return slots.filter(isBookable)
    .sort((a, b) => b.remainingCapacity - a.remainingCapacity || a.timeSlotId - b.timeSlotId)[0];
}

export function ReceptionSpecialtyChange({ appointment, onClose, onChanged }: {
  appointment: ReceptionAppointment; onClose: () => void; onChanged: (result: ReceptionSpecialtyChangeResult) => void;
}) {
  const { api } = useReceptionData();
  const serviceType = appointment.serviceType === 'BHYT' ? 'BHYT' : 'SERVICE';
  const [bookingWindow, setBookingWindow] = useState<{ today: string; latestDate: string } | null>(null);
  const [specialties, setSpecialties] = useState<{ id: number; name: string }[] | null>(null);
  const [specialtyId, setSpecialtyId] = useState('');
  const [requestedDate, setRequestedDate] = useState('');
  const [schedule, setSchedule] = useState<{ key: string; slots: ReceptionSlot[]; error?: string }>();
  const [windowKey, setWindowKey] = useState('');
  const [quoted, setQuoted] = useState<{ slotId: number; value: SpecialtyTransferQuote } | null>(null);
  const [reason, setReason] = useState('Bệnh nhân đặt online sai chuyên khoa.');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const lock = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([api.bookingWindow(controller.signal), api.specialties(controller.signal)]).then(([window, items]) => {
      if (controller.signal.aborted) return;
      setBookingWindow(window);
      setSpecialties(items.filter(item => item.id !== appointment.specialtyId && item.name !== appointment.specialtyName));
      setError('');
    }).catch(cause => { if (!controller.signal.aborted) setError(receptionError(cause)); });
    return () => controller.abort();
  }, [api, appointment.specialtyId, appointment.specialtyName, revision]);

  const today = bookingWindow?.today ?? '';
  const date = requestedDate && bookingWindow && requestedDate >= today && requestedDate <= bookingWindow.latestDate ? requestedDate : today;
  const sameDay = date === today;
  const selectedSpecialty = Number(specialtyId) || null;
  const scheduleKey = `${date}/${selectedSpecialty}/${revision}`;

  const matches = useCallback((slot: ReceptionSlot) => slot.specialtyId === selectedSpecialty && slot.serviceType === serviceType,
    [selectedSpecialty, serviceType]);
  // Today is an offline check-in at the desk; later days keep the online booking and its quota.
  const loadDates = useCallback((fromDate: string, toDate: string, signal: AbortSignal) => loadAvailableDates({
    fromDate, toDate, today, signal, matches, fetchDay: (day, daySignal) => api.slots(day, day === today, daySignal, undefined, selectedSpecialty),
  }), [api, matches, selectedSpecialty, today]);

  useEffect(() => {
    if (!selectedSpecialty || !date) return;
    const controller = new AbortController();
    api.slots(date, date === today, controller.signal, undefined, selectedSpecialty).then(slots => {
      if (!controller.signal.aborted) setSchedule({ key: scheduleKey, slots });
    }).catch(cause => {
      if (!controller.signal.aborted) setSchedule({ key: scheduleKey, slots: [], error: receptionError(cause) });
    });
    return () => controller.abort();
  }, [api, date, today, selectedSpecialty, scheduleKey]);

  const daySchedule = schedule?.key === scheduleKey ? schedule : undefined;
  const currentTime = businessClock();
  const windows = groupReceptionSlots(daySchedule?.slots.filter(matches) ?? []);
  const selectedWindow = windows.find(window => window.key === windowKey && canChooseWindow(window, date, today, currentTime));
  const choice = selectedWindow ? pickSlot(selectedWindow.slots) : undefined;
  const quote = choice && quoted?.slotId === choice.timeSlotId ? quoted.value : null;

  useEffect(() => {
    if (!choice) return;
    const slotId = choice.timeSlotId;
    const controller = new AbortController();
    api.specialtyChangePreview(appointment.appointmentId, slotId, controller.signal)
      .then(value => { if (!controller.signal.aborted) setQuoted({ slotId, value }); })
      .catch(e => { if (!controller.signal.aborted) setError(receptionError(e)); });
    return () => controller.abort();
  }, [api, appointment.appointmentId, choice?.timeSlotId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (lock.current || !choice || !quote || quote.targetFee == null || !reason.trim()) return;
    lock.current = true; setBusy(true); setError('');
    try { onChanged(await api.changeSpecialty(appointment.appointmentId, choice.timeSlotId, reason.trim(), quote.targetFee, quote.paidAmount)); }
    catch (e) { setError(receptionError(e)); setWindowKey(''); setRevision(value => value + 1); }
    finally { lock.current = false; setBusy(false); }
  }
  function chooseSpecialty(value: string) { setSpecialtyId(value); setRequestedDate(''); setWindowKey(''); setError(''); }
  function chooseDate(value: string) { if (value === date) return; setRequestedDate(value); setWindowKey(''); setError(''); }
  function reload() { setSchedule(undefined); setWindowKey(''); setError(''); setRevision(value => value + 1); }

  const selectClass = 'mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 mc-control-text transition-colors hover:enabled:border-slate-400 focus-visible:outline-2 focus-visible:outline-primary-pressed disabled:bg-slate-100';
  return <ReceptionDialog wide title="Đổi chuyên khoa và lịch khám" onClose={() => { if (!busy) onClose(); }}>
    <form onSubmit={submit} className="space-y-5">
      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="mc-body-emphasis font-bold text-slate-900">{appointment.patientName}</p>
          <span className="mc-caption font-mono text-slate-600">Lịch {appointment.appointmentCode}</span>
        </div>
        <p className="mc-body text-slate-700">Chuyên khoa đang đặt: <strong className="font-semibold text-slate-900">{appointment.specialtyName}</strong> · {appointment.roomName} · {formatDisplayDate(appointment.appointmentDate)} {appointment.startTime.slice(0, 5)}</p>
      </div>
      {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 mc-body text-rose-700">{error}</p>}
      <fieldset disabled={busy || !bookingWindow} className="min-w-0 space-y-5">
        <label className="block mc-form-label font-semibold text-slate-800">
          Chuyên khoa đúng <span aria-hidden="true" className="text-rose-600">*</span>
          <FormSelect label="Chuyên khoa đúng" required className={selectClass} value={specialtyId} onChange={event => chooseSpecialty(event.target.value)}>
            <option value="">{specialties === null ? 'Đang tải chuyên khoa…' : 'Chọn chuyên khoa'}</option>
            {specialties?.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </FormSelect>
        </label>

        {selectedSpecialty && bookingWindow && <section aria-label="Chọn ngày và khung giờ khám" className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
          <div className="min-w-0 space-y-1.5">
            <BookingCalendar key={selectedSpecialty} hospitalId={getStoredAuthSession()?.hospitalId ?? 0} specialtyId={selectedSpecialty}
              date={date} minDate={today} maxDate={bookingWindow.latestDate} loadDates={loadDates} onDate={chooseDate} />
            <p className="mc-caption text-slate-500">Có thể chọn từ {formatDisplayDate(today)} đến {formatDisplayDate(bookingWindow.latestDate)}.</p>
          </div>
          <div className="min-w-0 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Khung giờ ngày {formatDisplayDate(date)}</h3>
            {!daySchedule && <p role="status" className="mc-body text-slate-500">Đang tải khung giờ…</p>}
            {daySchedule?.error && <p role="alert" className="mc-body text-rose-700">{daySchedule.error}</p>}
            {daySchedule && !daySchedule.error && !windows.length && <p role="status" className="rounded-lg bg-slate-50 p-4 mc-body text-slate-600">Ngày này chưa có khung giờ còn nhận. Vui lòng chọn ngày khác.</p>}
            {daySchedule && !daySchedule.error && <div className="max-h-[22rem] space-y-5 overflow-y-auto overscroll-contain p-1">
              <BookingSlotGrid slots={toSlotOptions(windows, date, today, currentTime)} selectedSlotId={selectedWindow?.key ?? null}
                onSlot={key => { setWindowKey(key); setError(''); }} capacityMode={sameDay ? 'offline' : 'online'} />
            </div>}
          </div>
        </section>}

        {choice && <>
          <p className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 mc-body text-amber-900">{sameDay
            ? 'Lịch hôm nay: sau khi đổi, bệnh nhân được check-in ngay tại phòng mới theo đăng ký offline và nhận số thứ tự mới.'
            : `Lịch ngày ${formatDisplayDate(date)}: lịch vẫn là lịch online. Bệnh nhân nhận mã QR mới qua email và check-in vào ngày khám.`}
            {' '}Hình thức {serviceType === 'BHYT' ? 'khám BHYT' : 'khám dịch vụ'} được giữ nguyên.</p>
          <div className="space-y-3 rounded-xl border border-tint-border bg-tint/40 p-4 mc-body">
            <dl className="grid gap-3 sm:grid-cols-3">
              <div className="min-w-0">
                <dt className="mc-caption text-slate-600">Bác sĩ</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{[choice.rankName, choice.doctorName].filter(Boolean).join(' ') || '-'}</dd>
              </div>
              <div className="min-w-0">
                <dt className="mc-caption text-slate-600">Phòng khám</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{[choice.roomName, choice.roomLocation].filter(Boolean).join(' · ')}</dd>
              </div>
              <div className="min-w-0">
                <dt className="mc-caption text-slate-600">Phí khám dự kiến</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">{choice.price == null ? 'Chưa xác định' : money(choice.price)}</dd>
              </div>
            </dl>
            <CareCostBreakdown cost={choice} estimated flat />
            {!quote && <p role="status" className="border-t border-tint-border/80 pt-3 text-slate-600">Đang tính chênh lệch phí…</p>}
            {quote && (
              <div className="space-y-1.5 border-t border-tint-border/80 pt-3">
                <p>Đã thanh toán được bảo lưu: <strong className="tabular-nums">{money(quote.paidAmount)}</strong></p>
                {quote.targetFee == null ? (
                  <p className="text-amber-800">Chưa xác định phí mới nên chưa thể chuyển chuyên khoa.</p>
                ) : (
                  <>
                    <p>Cần thu thêm: <strong className="tabular-nums">{money(quote.additionalAmount ?? 0)}</strong></p>
                    <p>Cần hoàn: <strong className="tabular-nums">{money(quote.refundAmount ?? 0)}</strong></p>
                    <p className="mc-caption text-slate-600">Phiếu đã thu được giữ nguyên. Phần thu thêm phải thanh toán trước khi vào khám; phần chờ hoàn không chặn khám khi đã trả đủ phí mới.</p>
                  </>
                )}
              </div>
            )}
          </div>
        </>}
        <label className="block mc-form-label font-semibold text-slate-800">
          Lý do đổi chuyên khoa <span aria-hidden="true" className="text-rose-600">*</span>
          <textarea required maxLength={300} rows={3} className="mt-1.5 min-h-24 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 mc-control-text transition-colors hover:enabled:border-slate-400 focus-visible:outline-2 focus-visible:outline-primary-pressed disabled:bg-slate-100" value={reason} onChange={event => setReason(event.target.value)} />
        </label>
      </fieldset>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
        <button type="button" disabled={busy} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 mc-button-text font-semibold text-primary transition-colors hover:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed disabled:opacity-50" onClick={reload}>
          <RefreshCw aria-hidden="true" className="size-4 shrink-0" />
          <span>Tải lại lịch</span>
        </button>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2.5">
          <button type="button" disabled={busy} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 mc-button-text font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed disabled:opacity-50" onClick={onClose}>Hủy</button>
          <button type="submit" disabled={busy || !choice || !quote || quote.targetFee == null || !reason.trim()} className={`${receptionButton} inline-flex min-h-11 items-center justify-center mc-button-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed`}>{busy ? 'Đang chuyển lịch…' : sameDay ? 'Xác nhận đổi và check-in' : 'Xác nhận đổi lịch'}</button>
        </div>
      </div>
    </form>
  </ReceptionDialog>;
}
