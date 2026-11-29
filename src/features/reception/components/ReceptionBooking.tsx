'use client';

import { useEffect, useRef, useState } from 'react';
import { CareCostBreakdown } from '@/src/shared/components/CareCostBreakdown';
import { BookingStep1Mode } from '@/src/features/booking/components/BookingStep1Mode';
import { BookingScheduleStep } from '@/src/features/booking/components/BookingScheduleStep';
import { ProgressiveBookingSection } from '@/src/features/booking/components/ProgressiveBookingSection';
import { BookingSearchSelect } from '@/src/features/booking/workflow/BookingSearchSelect';
import { matchesBookingQuery } from '@/src/features/booking/workflow/hospital-search';
import { bookingBackClass, bookingButtonClass } from '@/src/features/booking/components/booking-styles';
import type { BookingMode } from '@/src/features/booking/types';
import { bookingToday } from '@/src/features/booking/utils/booking-dates';
import { businessNow } from '@/src/shared/lib/business-time';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import type { ReceptionPatient, ReceptionSlot } from '../api/reception-api';
import { useReceptionData } from '../ReceptionDataProvider';
import { receptionCard, receptionField, receptionError } from './reception-ui';

const businessTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

function isBookable(slot: ReceptionSlot) {
  return slot.remainingCapacity > 0 && slot.bookable !== false;
}

export function ReceptionBooking({ patient, visible, onChangePatient, onBooked }: {
  patient: ReceptionPatient; visible: boolean; onChangePatient: () => void; onBooked: (patientName: string) => void;
}) {
  const { api } = useReceptionData();
  const panelRef = useRef<HTMLElement>(null);
  const scheduleRef = useRef<HTMLDivElement>(null);
  const submitting = useRef(false);
  const [step, setStep] = useState(1);
  const [mode, setMode] = useState<BookingMode | null>(null);
  const [specialtyId, setSpecialtyId] = useState<number | null>(null);
  const [requestedDate, setRequestedDate] = useState('');
  const [slotId, setSlotId] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [revision, setRevision] = useState(0);
  const [specialtyRevision, setSpecialtyRevision] = useState(0);
  const [bookingWindow, setBookingWindow] = useState<{ today: string; latestDate: string } | null>(null);
  const [windowError, setWindowError] = useState('');
  const [specialties, setSpecialties] = useState<{ id: number; name: string }[] | null>(null);
  const [specialtyError, setSpecialtyError] = useState('');
  const [schedule, setSchedule] = useState<{ date: string; slots: ReceptionSlot[]; error?: string }>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const today = bookingWindow?.today ?? bookingToday();
  const date = requestedDate && bookingWindow && requestedDate >= today && requestedDate <= bookingWindow.latestDate
    ? requestedDate : today;
  const showSpecialties = visible && step >= 2;
  const showSchedule = showSpecialties && specialtyId !== null && step >= 3;

  useEffect(() => {
    if (!visible) return;
    panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    panelRef.current?.focus({ preventScroll: true });
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const controller = new AbortController();
    api.bookingWindow(controller.signal).then(result => {
      if (controller.signal.aborted) return;
      setBookingWindow(previous => previous?.today === result.today && previous.latestDate === result.latestDate ? previous : result);
      setWindowError('');
    }).catch(cause => { if (!controller.signal.aborted) setWindowError(receptionError(cause)); });
    return () => controller.abort();
  }, [api, revision, visible]);

  useEffect(() => {
    if (!showSpecialties) return;
    const controller = new AbortController();
    api.specialties(controller.signal).then(items => {
      if (controller.signal.aborted) return;
      setSpecialties(items);
      setSpecialtyError('');
    }).catch(cause => { if (!controller.signal.aborted) setSpecialtyError(receptionError(cause)); });
    return () => controller.abort();
  }, [api, showSpecialties, specialtyRevision]);

  useEffect(() => {
    if (!showSchedule || !bookingWindow) return;
    const controller = new AbortController();
    api.slots(date, true, controller.signal).then(slots => {
      if (!controller.signal.aborted) setSchedule({ date, slots });
    }).catch(cause => {
      if (!controller.signal.aborted) setSchedule({ date, slots: [], error: receptionError(cause) });
    });
    return () => controller.abort();
  }, [api, bookingWindow, date, revision, showSchedule]);

  useEffect(() => {
    if (!showSchedule || busy) return;
    const timer = window.setInterval(() => setRevision(value => value + 1), 60_000);
    return () => window.clearInterval(timer);
  }, [showSchedule, busy]);

  const daySchedule = schedule?.date === date ? schedule : undefined;
  const slots = daySchedule?.slots.filter(slot => slot.specialtyId === specialtyId
    && slot.serviceType === (mode === 'bhyt' ? 'BHYT' : 'SERVICE')) ?? [];
  const currentTime = businessTime.format(businessNow());
  const isCurrent = (slot: ReceptionSlot) => date === today
    && slot.startTime.slice(0, 8) <= currentTime && currentTime < slot.endTime.slice(0, 8);
  const autoSlotId = step === 3 && slotId === null
    ? slots.find(slot => isCurrent(slot) && isBookable(slot))?.timeSlotId : undefined;
  const selectedId = slotId ?? (autoSlotId === undefined ? null : String(autoSlotId));
  const choice = !windowError && !daySchedule?.error
    ? slots.find(slot => isBookable(slot) && String(slot.timeSlotId) === selectedId) : undefined;
  const specialtyName = specialties?.find(item => item.id === specialtyId)?.name;

  useEffect(() => {
    if (!visible || autoSlotId === undefined) return;
    const frame = requestAnimationFrame(() => {
      const selectedSlot = scheduleRef.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]');
      selectedSlot?.focus({ preventScroll: true });
      selectedSlot?.scrollIntoView({ block: 'nearest' });
    });
    return () => cancelAnimationFrame(frame);
  }, [autoSlotId, visible]);

  function chooseSpecialty(id: number) {
    setSpecialtyId(id);
    setRequestedDate('');
    setSlotId(null);
    setError('');
    setStep(3);
  }

  async function submit() {
    if (submitting.current || !choice || !reason.trim()) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      await api.createBooking(patient.id, choice.timeSlotId, reason.trim());
      onBooked(patient.fullName);
    } catch (cause) {
      setError(receptionError(cause));
      setRevision(value => value + 1);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return <section hidden={!visible} ref={panelRef} tabIndex={-1} aria-labelledby="reception-booking-title" className="scroll-mt-6 space-y-6 outline-none">
    <div className={receptionCard}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-emerald-700">Đã chọn hồ sơ bệnh nhân</p>
          <h2 id="reception-booking-title" className="mt-1 break-words text-xl font-bold">{patient.fullName}</h2>
          <p className="mt-1 text-sm text-slate-700">Ngày sinh: {formatDisplayDate(patient.dob)} · Giới tính: {patient.gender === 'MALE' ? 'Nam' : patient.gender === 'FEMALE' ? 'Nữ' : 'Khác'} · CCCD: {patient.maskedNationalId || 'Chưa cập nhật'}</p>
          <p className="mt-1 break-all text-sm text-slate-600">Mã bệnh nhân: {patient.patientCode}</p>
        </div>
        <button type="button" disabled={busy} className={bookingBackClass} onClick={onChangePatient}>Đổi bệnh nhân</button>
      </div>
    </div>

    <ProgressiveBookingSection label="Hình thức khám" active={step === 1} busy={busy} scroll={false}>
      <BookingStep1Mode selectedMode={mode} onSelectMode={value => {
        if (value === mode) return;
        setMode(value);
        setSpecialtyId(null);
        setSlotId(null);
        setError('');
        setStep(1);
      }} onContinue={() => setStep(2)} />
    </ProgressiveBookingSection>
    {step >= 2 && <ProgressiveBookingSection label="Chuyên khoa" active={step === 2} busy={busy}>
      <section className={receptionCard}>
        <h3 className="text-xl font-bold text-slate-900">Chọn chuyên khoa</h3>
        {specialtyError && <p role="alert" className="text-sm text-rose-700">{specialtyError}{' '}
          <button type="button" className="font-semibold underline" onClick={() => setSpecialtyRevision(value => value + 1)}>Thử lại</button>
        </p>}
        {specialties === null && !specialtyError && <p role="status" className="text-sm text-slate-600">Đang tải chuyên khoa…</p>}
        <BookingSearchSelect label="Chuyên khoa" options={specialties ?? []} selectedId={specialtyId}
          onSelect={chooseSpecialty} disabled={specialties === null}
          placeholder="Chọn chuyên khoa" searchLabel="Tìm chuyên khoa" emptyMessage="Chưa có chuyên khoa tại cơ sở."
          matchesQuery={(option, query) => matchesBookingQuery(option.name, query)} />
      </section>
    </ProgressiveBookingSection>}
    {step >= 3 && <ProgressiveBookingSection label="Ngày và khung giờ khám" active={step === 3} busy={busy} scroll={autoSlotId === undefined}>
      <div ref={scheduleRef}>
        <BookingScheduleStep title="Chọn ngày và khung giờ khám" description={specialtyName}
          calendar={<label className="block max-w-xs text-sm font-semibold">Ngày khám
            <input type="date" className={receptionField} value={date} min={today} max={bookingWindow?.latestDate}
              disabled={!bookingWindow || busy} onChange={event => {
                setRequestedDate(event.target.value);
                setSlotId(null);
                setError('');
                setStep(3);
              }} />
          </label>}
          date={date} minDate={today} maxDate={bookingWindow?.latestDate ?? today} capacityMode="offline"
          loading={!daySchedule && !windowError} error={windowError || daySchedule?.error}
          onRetry={() => setRevision(value => value + 1)}
          emptyMessage="Ngày này chưa có khung giờ tiếp nhận cho chuyên khoa và hình thức đã chọn. Vui lòng chọn ngày khác."
          slots={slots.map(slot => ({
            id: String(slot.timeSlotId), appointmentDate: slot.appointmentDate,
            startTime: slot.startTime, endTime: slot.endTime,
            session: Number(slot.startTime.slice(0, 2)) < 12 ? 'MORNING' : 'AFTERNOON',
            remainingCapacity: slot.remainingCapacity, current: isCurrent(slot), disabled: !isBookable(slot),
            detail: [slot.rankName, slot.doctorName, slot.roomName].filter(Boolean).join(' · '),
          }))}
          selectedSlotId={selectedId} continueDisabled={!choice}
          onSlot={id => { setSlotId(id); setStep(3); setError(''); }}
          onContinue={() => { if (choice) { setSlotId(String(choice.timeSlotId)); setStep(4); } }} />
      </div>
    </ProgressiveBookingSection>}
    {step === 4 && <ProgressiveBookingSection label="Xác nhận đăng ký khám" active busy={busy}>
      <form className={receptionCard} onSubmit={event => { event.preventDefault(); void submit(); }}>
        <h3 className="text-xl font-bold text-slate-900">Xác nhận đăng ký khám</h3>
        {choice ? <>
          <dl className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm sm:grid-cols-2">{[
            ['Người khám', patient.fullName], ['Hình thức', mode === 'bhyt' ? 'Khám BHYT' : 'Khám theo yêu cầu'],
            ['Chuyên khoa', choice.specialtyName], ['Bác sĩ', [choice.rankName, choice.doctorName].filter(Boolean).join(' ')],
            ['Ngày và khung giờ', `${formatDisplayDate(choice.appointmentDate)} · ${choice.startTime.slice(0, 5)}–${choice.endTime.slice(0, 5)}`],
            ['Phòng khám', [choice.roomName, choice.roomLocation].filter(Boolean).join(' · ')],
          ].map(([label, value]) => <div key={label}><dt className="text-slate-500">{label}</dt><dd className="mt-1 font-semibold text-slate-900">{value}</dd></div>)}</dl>
          <CareCostBreakdown cost={choice} estimated />
        </> : <p role="status" className="text-sm text-amber-800">Khung giờ đã chọn không còn khả dụng. Vui lòng chọn lại khung giờ.</p>}
        <label className="block text-sm font-semibold">Lý do khám
          <textarea required maxLength={500} rows={3} disabled={busy} className={`${receptionField} h-auto py-3`}
            value={reason} onChange={event => setReason(event.target.value)} />
        </label>
        {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        <div className="flex justify-between gap-3">
          <button type="button" className={bookingBackClass} disabled={busy} onClick={() => { setStep(3); setError(''); }}>Quay lại</button>
          <button type="submit" className={bookingButtonClass} disabled={busy || !choice || !reason.trim()}>{busy ? 'Đang đăng ký…' : 'Đăng ký khám'}</button>
        </div>
      </form>
    </ProgressiveBookingSection>}
  </section>;
}
