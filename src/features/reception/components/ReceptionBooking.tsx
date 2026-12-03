'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { BhytBookingCalendar } from '@/src/features/booking/components/BhytBookingCalendar';
import { getStoredAuthSession } from '@/src/features/auth/auth-storage';
import { matchesBookingQuery } from '@/src/features/booking/workflow/hospital-search';
import { bookingBackClass, bookingButtonClass } from '@/src/features/booking/components/booking-styles';
import type { BhytBookingWindow } from '@/src/features/booking/models/types/bhyt.types';
import type { BookingMode } from '@/src/features/booking/types';
import { bookingToday } from '@/src/features/booking/utils/booking-dates';
import { groupReceptionSlots, isBookable } from '../utils/reception-slot-windows';
import { businessNow } from '@/src/shared/lib/business-time';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import type { ReceptionPatient, ReceptionSlot } from '../api/reception-api';
import { useReceptionData } from '../ReceptionDataProvider';
import { receptionError } from './reception-ui';

import { BookingStep1Mode } from '@/src/features/booking/components/BookingStep1Mode';
import { BookingScheduleStep } from '@/src/features/booking/components/BookingScheduleStep';
import { BookingConfirmStep } from '@/src/features/booking/components/BookingConfirmStep';
import { BookingSearchSelect } from '@/src/features/booking/workflow/BookingSearchSelect';
import { Stethoscope, SplitSquareVertical } from 'lucide-react';
import { BookingStepActions, BookingStepHeader } from '@/src/features/booking/components/BookingStepHeader';

const businessTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

function toBookingWindow(date: string, key: string): BhytBookingWindow {
  const [startTime, endTime] = key.split('/');
  return { appointmentDate: date, session: Number(startTime.slice(0, 2)) < 12 ? 'MORNING' : 'AFTERNOON', startTime, endTime };
}

export function ReceptionBooking({ patient, visible, onBusyChange, onBooked }: {
  patient: ReceptionPatient; visible: boolean; onBusyChange?: (busy: boolean) => void; onBooked: (patientName: string) => void;
}) {
  const { api } = useReceptionData();
  const panelRef = useRef<HTMLElement>(null);
  const [direction, setDirection] = useState(1);
  const submitting = useRef(false);
  const [step, setStep] = useState(1);
  const [mode, setMode] = useState<BookingMode | null>(null);
  const [specialtyId, setSpecialtyId] = useState<number | null>(null);
  const [requestedDate, setRequestedDate] = useState('');
  const [windowKey, setWindowKey] = useState<string | null>(null);
  const [reviewedWindow, setReviewedWindow] = useState<BhytBookingWindow | null>(null);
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
  useEffect(() => { onBusyChange?.(busy); }, [busy, onBusyChange]);
  useEffect(() => () => onBusyChange?.(false), [onBusyChange]);
  const today = bookingWindow?.today ?? bookingToday();
  const date = requestedDate && bookingWindow && requestedDate >= today && requestedDate <= bookingWindow.latestDate
    ? requestedDate : today;
  const showSpecialties = visible && step >= 2;
  const showSchedule = showSpecialties && specialtyId !== null && step >= 3;

  const loadDates = useCallback(async (fromDate: string, toDate: string, signal: AbortSignal) => {
    const dates: string[] = [];
    const cursor = new Date(`${fromDate}T00:00:00Z`);
    while (cursor.toISOString().slice(0, 10) <= toDate) {
      dates.push(cursor.toISOString().slice(0, 10));
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    const available: string[] = [];
    let next = 0;
    // The reception endpoint accepts one date; limit concurrent daily requests.
    await Promise.all(Array.from({ length: Math.min(4, dates.length) }, async () => {
      while (next < dates.length) {
        signal.throwIfAborted();
        const day = dates[next++];
        const items = await api.slots(day, true, signal);
        const time = businessTime.format(businessNow());
        if (items.some(slot => slot.specialtyId === specialtyId
          && slot.serviceType === (mode === 'bhyt' ? 'BHYT' : 'SERVICE')
          && isBookable(slot) && (day !== today || slot.endTime.slice(0, 8) > time))) available.push(day);
      }
    }));
    return available;
  }, [api, specialtyId, mode, today]);

  useEffect(() => {
    if (!visible) return;
    panelRef.current?.focus({ preventScroll: true });
  }, [visible, step]);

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
  const windows = groupReceptionSlots(slots);
  const canChooseWindow = (window: typeof windows[number]) => window.remaining > 0 && !window.closed
    && (date !== today || window.key.split('/')[1] > currentTime);
  const firstAvailable = windows.find(canChooseWindow);
  const selectedWindow = windowKey === null ? firstAvailable : windows.find(window => window.key === windowKey);
  const choice = !windowError && selectedWindow && canChooseWindow(selectedWindow) ? selectedWindow : undefined;
  const reviewed = Boolean(choice && reviewedWindow?.appointmentDate === date
    && reviewedWindow.startTime === choice.key.split('/')[0] && reviewedWindow.endTime === choice.key.split('/')[1]);
  const specialtyName = specialties?.find(item => item.id === specialtyId)?.name;

  function navigate(next: number) {
    setDirection(next < step ? -1 : 1);
    setError('');
    setStep(next);
  }

  function chooseSpecialty(id: number) {
    if (specialtyId === id) return;
    setSpecialtyId(id);
    setRequestedDate('');
    setWindowKey(null);
    setReviewedWindow(null);
  }

  async function submit() {
    if (submitting.current || !choice || !reviewed || !reviewedWindow || !mode || specialtyId === null || !reason.trim()) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      await api.createBooking({
        patientId: patient.id, serviceType: mode === 'bhyt' ? 'BHYT' : 'SERVICE',
        specialtyId, window: reviewedWindow, appointReason: reason.trim(),
      });
      onBooked(patient.fullName);
    } catch (cause) {
      navigate(3);
      setSchedule(undefined);
      setReviewedWindow(null);
      setError(receptionError(cause));
      setRevision(value => value + 1);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  const showPatient = !(step === 4 && mode === 'demand');
  return <section hidden={!visible} ref={panelRef} tabIndex={-1} aria-label="Đăng ký khám trực tiếp" className={`scroll-mt-6 outline-none ${showPatient ? 'lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start lg:gap-8' : 'space-y-6'}`}>
    {showPatient && <section aria-labelledby="reception-booking-title" className="space-y-5 border-b border-slate-200 pb-6 lg:sticky lg:top-6 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-8">
      <h2 id="reception-booking-title" className="text-base font-bold text-slate-900">Thông tin bệnh nhân</h2>
      <dl className="grid grid-cols-1 gap-3">
        {[
          ['Họ tên', patient.fullName],
          ['Ngày sinh', formatDisplayDate(patient.dob)],
          ['Giới tính', patient.gender === 'MALE' ? 'Nam' : patient.gender === 'FEMALE' ? 'Nữ' : 'Khác'],
          ['CCCD', patient.maskedNationalId],
          ['Điện thoại', patient.maskedPhone],
          ['Email', patient.email],
        ].map(([label, value]) => <div key={label} className="grid min-w-0 grid-cols-[88px_minmax(0,1fr)] items-baseline gap-3">
          <dt>{label}</dt>
          <dd className={`min-w-0 break-words ${value ? 'text-slate-800' : 'text-slate-500'}`}>{value || 'Chưa cập nhật'}</dd>
        </div>)}
      </dl>
    </section>}

    <div className="min-w-0 space-y-6">
    <p className="text-xs font-semibold text-slate-600" aria-live="polite">Bước {step}/4</p>
    <div key={step} className="reception-booking-step flex min-h-[32rem] flex-col" data-back={direction < 0}>
    {step === 1 && <BookingStep1Mode embedded selectedMode={mode} onSelectMode={value => {
      if (value === mode) return;
      setMode(value); setSpecialtyId(null); setRequestedDate(''); setWindowKey(null); setReviewedWindow(null);
    }} onContinue={() => navigate(2)} />}
    {step === 2 && <section className="flex flex-1 flex-col gap-6">
      <BookingStepHeader icon={<Stethoscope aria-hidden="true" />} title="Chọn chuyên khoa" description="Chọn chuyên khoa phù hợp với lý do khám của bệnh nhân." />
      <BookingSearchSelect resultsPlacement="inline" label="Chuyên khoa" options={specialties ?? []} selectedId={specialtyId}
        onSelect={chooseSpecialty} placeholder={specialties === null ? 'Đang tải chuyên khoa...' : 'Chọn chuyên khoa'}
        searchLabel="Tìm theo tên chuyên khoa" emptyMessage="Không tìm thấy chuyên khoa phù hợp."
        disabled={!specialties?.length} matchesQuery={(item, query) => matchesBookingQuery(item.name, query)} />
      {specialtyError && <p role="alert">{specialtyError}{' '}<button type="button" className="underline"
        onClick={() => setSpecialtyRevision(v => v + 1)}>Thử lại</button></p>}
      <BookingStepActions onBack={() => navigate(1)}>
        <button type="button" className={bookingButtonClass} disabled={!specialtyId} onClick={() => navigate(3)}>Tiếp tục</button>
      </BookingStepActions>
    </section>}
    {step === 3 && <BookingScheduleStep embedded slotsScrollable title={mode === 'bhyt' ? 'Chọn lịch khám BHYT' : 'Chọn lịch khám dịch vụ'}
      description={specialtyName} capacityMode="offline" date={date} minDate={today} maxDate={bookingWindow?.latestDate ?? today}
      calendar={bookingWindow && <BhytBookingCalendar hospitalId={getStoredAuthSession()?.hospitalId ?? 0} specialtyId={specialtyId}
        date={date} minDate={today} maxDate={bookingWindow.latestDate} loadDates={loadDates}
        onDate={value => { if (value === date) return; setRequestedDate(value); setWindowKey(null); setReviewedWindow(null); setError(''); }} />}
      loading={!daySchedule && !windowError} error={windowError || daySchedule?.error} bookingError={error}
      onRetry={() => setRevision(v => v + 1)} slots={windows.map(group => {
        const [startTime, endTime] = group.key.split('/');
        const available = canChooseWindow(group);
        return { id: group.key, appointmentDate: date, startTime, endTime,
          session: Number(startTime.slice(0, 2)) < 12 ? 'MORNING' : 'AFTERNOON',
          remainingCapacity: available ? group.remaining : undefined,
          current: date === today && startTime <= currentTime && currentTime < endTime,
          disabled: !available, detail: available ? undefined : group.closed ? 'Ngừng nhận'
            : date === today && endTime <= currentTime ? 'Đã qua giờ' : 'Hết chỗ' };
      })}
      selectedSlotId={choice ? selectedWindow?.key ?? null : null} continueDisabled={!choice}
      onBack={() => navigate(2)} onSlot={key => { setWindowKey(key); setReviewedWindow(null); setError(''); }}
      onContinue={() => { if (choice) { setWindowKey(choice.key); setReviewedWindow(toBookingWindow(date, choice.key)); navigate(4); } }} />}
    {step === 4 && (choice && reviewed && reviewedWindow ? <BookingConfirmStep embedded
      title={mode === 'bhyt' ? 'Xác nhận lịch khám BHYT' : 'Xác nhận lịch khám dịch vụ'}
      summary={{ patient: { ...patient, relationship: '—', status: '' },
        hospitalName: 'Cơ sở đang tiếp nhận', specialtyName: specialtyName ?? '',
        pendingSpecialty: mode === 'bhyt' ? false : undefined, window: reviewedWindow,
        timeLabel: 'Ngày và khung giờ', assignmentNote: 'Bác sĩ và phòng khám sẽ được hệ thống phân tự động khi xác nhận.' }}
      summaryContent={mode === 'demand' ? <dl className="grid grid-cols-2 gap-x-8 gap-y-4">
        {[
          ['Người khám', patient.fullName],
          ['Chuyên khoa', specialtyName || 'Chưa cập nhật'],
          ['Ngày khám', formatDisplayDate(reviewedWindow.appointmentDate)],
          ['Khung giờ', `${reviewedWindow.startTime.slice(0, 5)} – ${reviewedWindow.endTime.slice(0, 5)}`],
        ].map(([label, value]) => <div key={label} className="min-w-0 space-y-1"><dt className="text-slate-500">{label}</dt><dd className="break-words font-medium text-slate-800">{value}</dd></div>)}
      </dl> : undefined}
      reason={reason} onReason={setReason} saving={busy} error={error} submitLabel="Đăng ký khám"
      note={mode === 'bhyt' ? 'Mức chi trả thực tế sẽ được xác định sau khi kiểm tra thông tin BHYT tại bệnh viện.' : undefined}
      onBack={() => navigate(3)} onSubmit={event => { event.preventDefault(); void submit(); }} />
      : <div role="status" className="flex flex-1 flex-col gap-6"><p>Khung giờ đã thay đổi hoặc hết chỗ. Vui lòng kiểm tra lại ngày và khung giờ.</p>
        <BookingStepActions onBack={() => navigate(3)} /></div>)}
    </div>
    </div>
  </section>;
}
