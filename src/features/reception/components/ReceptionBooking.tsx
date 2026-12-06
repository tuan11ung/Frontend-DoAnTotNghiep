'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { BookingCalendar } from '@/src/features/booking/components/BookingCalendar';
import { getStoredAuthSession } from '@/src/features/auth/auth-storage';
import { matchesBookingQuery } from '@/src/features/booking/workflow/hospital-search';
import { bookingBackClass, bookingButtonClass, bookingInputClass } from '@/src/features/booking/components/booking-styles';
import type { BookingWindow, BookingSlot } from '@/src/features/booking/models/types/appointment-booking.types';
import type { BookingSlotOption } from '@/src/features/booking/models/types/booking-view.types';
import type { BookingMode } from '@/src/features/booking/types';
import { bookingToday } from '@/src/features/booking/utils/booking-dates';
import { businessClock } from '../utils/reception-slot-windows';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import type { ReceptionPatient, ReceptionRank } from '../api/reception-api';
import { useReceptionData } from '../ReceptionDataProvider';
import { receptionError } from './reception-ui';

import { BookingStep1Mode } from '@/src/features/booking/components/BookingStep1Mode';
import { BookingScheduleStep } from '@/src/features/booking/components/BookingScheduleStep';
import { BookingConfirmStep } from '@/src/features/booking/components/BookingConfirmStep';
import { BookingSearchSelect } from '@/src/features/booking/workflow/BookingSearchSelect';
import { Stethoscope, SplitSquareVertical } from 'lucide-react';
import { BookingStepActions, BookingStepHeader } from '@/src/features/booking/components/BookingStepHeader';

function toBookingWindow(date: string, key: string): BookingWindow {
  const [startTime, endTime] = key.split('/');
  return { appointmentDate: date, session: Number(startTime.slice(0, 2)) < 12 ? 'MORNING' : 'AFTERNOON', startTime, endTime };
}

/** Tên trình độ đang chọn; undefined khi chưa tải danh mục hoặc chưa chọn. */
function findRankName(ranks: ReceptionRank[] | null, rankId: number | null): string | undefined {
  if (ranks === null || rankId === null) return undefined;
  for (const rank of ranks) {
    if (rank.id === rankId) return rank.name;
  }
  return undefined;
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
  const [rankId, setRankId] = useState<number | null>(null);
  const [ranks, setRanks] = useState<ReceptionRank[] | null>(null);
  const [rankError, setRankError] = useState('');
  const [rankRevision, setRankRevision] = useState(0);
  const [requestedDate, setRequestedDate] = useState('');
  const [windowKey, setWindowKey] = useState<string | null>(null);
  const [reviewedWindow, setReviewedWindow] = useState<BookingWindow | null>(null);
  const [reason, setReason] = useState('');
  const [revision, setRevision] = useState(0);
  const [specialtyRevision, setSpecialtyRevision] = useState(0);
  const [bookingWindow, setBookingWindow] = useState<{ today: string; latestDate: string } | null>(null);
  const [windowError, setWindowError] = useState('');
  const [specialties, setSpecialties] = useState<{ id: number; name: string }[] | null>(null);
  const [specialtyError, setSpecialtyError] = useState('');
  const [schedule, setSchedule] = useState<{ key: string; windows: BookingSlot[]; error?: string }>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { onBusyChange?.(busy); }, [busy, onBusyChange]);
  useEffect(() => () => onBusyChange?.(false), [onBusyChange]);
  const today = bookingWindow?.today ?? bookingToday();
  const date = requestedDate && bookingWindow && requestedDate >= today && requestedDate <= bookingWindow.latestDate
    ? requestedDate : today;
  const showSpecialties = visible && step >= 2;
  const serviceType = mode === 'bhyt' ? 'BHYT' : 'SERVICE';
  // Khám dịch vụ luôn phải chọn trình độ, khám BHYT thì không có trình độ
  const searchRankId = mode === 'bhyt' ? null : rankId;
  const rankReady = mode === 'bhyt' || rankId !== null;
  const showSchedule = showSpecialties && specialtyId !== null && rankReady && step >= 3;

  const loadDates = useCallback(async (fromDate: string, toDate: string, signal: AbortSignal) => {
    if (specialtyId === null || !rankReady) return [];
    const items = await api.windows({ serviceType, specialtyId, rankId: searchRankId, fromDate, toDate }, signal);
    const time = businessClock();
    const dates = new Set<string>();
    for (const item of items) {
      const remaining = item.remainingCapacity === undefined || item.remainingCapacity === null ? 0 : item.remainingCapacity;
      const past = item.window.appointmentDate === today && item.window.endTime.slice(0, 8) <= time;
      if (remaining > 0 && !past) dates.add(item.window.appointmentDate);
    }
    return [...dates];
  }, [api, specialtyId, serviceType, searchRankId, rankReady, today]);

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
    if (!showSpecialties || mode !== 'demand') return;
    const controller = new AbortController();
    api.ranks(controller.signal).then(items => {
      if (controller.signal.aborted) return;
      setRanks(items);
      setRankError('');
    }).catch(cause => { if (!controller.signal.aborted) setRankError(receptionError(cause)); });
    return () => controller.abort();
  }, [api, showSpecialties, mode, rankRevision]);

  useEffect(() => {
    if (!showSchedule || !bookingWindow) return;
    const controller = new AbortController();
    const key = `${date}/${specialtyId}/${searchRankId}`;
    api.windows({ serviceType, specialtyId: specialtyId as number, rankId: searchRankId, fromDate: date, toDate: date }, controller.signal).then(windows => {
      if (!controller.signal.aborted) setSchedule({ key, windows });
    }).catch(cause => {
      if (!controller.signal.aborted) setSchedule({ key, windows: [], error: receptionError(cause) });
    });
    return () => controller.abort();
  }, [api, bookingWindow, date, revision, showSchedule, specialtyId, searchRankId, serviceType]);

  useEffect(() => {
    if (!showSchedule || busy) return;
    const timer = window.setInterval(() => setRevision(value => value + 1), 60_000);
    return () => window.clearInterval(timer);
  }, [showSchedule, busy]);

  const daySchedule = schedule !== undefined && schedule.key === `${date}/${specialtyId}/${searchRankId}` ? schedule : undefined;
  const currentTime = businessClock();
  const slotOptions: BookingSlotOption[] = [];
  if (daySchedule !== undefined) {
    for (const item of daySchedule.windows) {
      if (item.window.appointmentDate !== date) continue;
      const { startTime, endTime, session } = item.window;
      const remaining = item.remainingCapacity === undefined || item.remainingCapacity === null ? 0 : item.remainingCapacity;
      const passed = date === today && endTime.slice(0, 8) <= currentTime;
      const available = remaining > 0 && !passed;
      let detail: string | undefined;
      if (!available) detail = passed ? 'Đã qua giờ' : 'Hết chỗ';
      slotOptions.push({
        id: startTime + '/' + endTime, appointmentDate: date, startTime, endTime, session,
        remainingCapacity: available ? remaining : undefined,
        current: date === today && startTime.slice(0, 8) <= currentTime && currentTime < endTime.slice(0, 8),
        disabled: !available, detail,
      });
    }
    slotOptions.sort((left, right) => left.id.localeCompare(right.id));
  }
  const firstAvailable = slotOptions.find(option => !option.disabled);
  const selectedOption = windowKey === null ? firstAvailable : slotOptions.find(option => option.id === windowKey);
  const choice = !windowError && selectedOption !== undefined && !selectedOption.disabled ? selectedOption : undefined;
  const reviewed = Boolean(choice && reviewedWindow?.appointmentDate === date
    && reviewedWindow.startTime === choice.startTime && reviewedWindow.endTime === choice.endTime);
  const specialtyName = specialties?.find(item => item.id === specialtyId)?.name;
  const rankName = findRankName(ranks, rankId);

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

  function chooseRank(id: number | null) {
    if (rankId === id) return;
    setRankId(id);
    setRequestedDate('');
    setWindowKey(null);
    setReviewedWindow(null);
  }

  async function submit() {
    if (submitting.current || !choice || !reviewed || !reviewedWindow || !mode || specialtyId === null || !rankReady || !reason.trim()) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      await api.createBooking({
        patientId: patient.id, serviceType, rankId: searchRankId,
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
      setMode(value); setSpecialtyId(null); setRankId(null); setRequestedDate(''); setWindowKey(null); setReviewedWindow(null);
    }} onContinue={() => navigate(2)} />}
    {step === 2 && <section className="flex flex-1 flex-col gap-6">
      <BookingStepHeader icon={<Stethoscope aria-hidden="true" />} title="Chọn chuyên khoa" description="Chọn chuyên khoa phù hợp với lý do khám của bệnh nhân." />
      <BookingSearchSelect resultsPlacement="inline" label="Chuyên khoa" options={specialties ?? []} selectedId={specialtyId}
        onSelect={chooseSpecialty} placeholder={specialties === null ? 'Đang tải chuyên khoa...' : 'Chọn chuyên khoa'}
        searchLabel="Tìm theo tên chuyên khoa" emptyMessage="Không tìm thấy chuyên khoa phù hợp."
        disabled={!specialties?.length} matchesQuery={(item, query) => matchesBookingQuery(item.name, query)} />
      {mode === 'demand' && <label className="block">
        <span className="mb-2 block text-sm font-bold">Trình độ bác sĩ</span>
        <select className={bookingInputClass} value={rankId === null ? '' : String(rankId)} disabled={ranks === null || ranks.length === 0}
          onChange={event => chooseRank(event.target.value === '' ? null : Number(event.target.value))}>
          <option value="">{ranks === null ? 'Đang tải trình độ...' : 'Chọn trình độ'}</option>
          {(ranks === null ? [] : ranks).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>}
      {rankError && <p role="alert">{rankError}{' '}<button type="button" className="underline"
        onClick={() => setRankRevision(v => v + 1)}>Thử lại</button></p>}
      {specialtyError && <p role="alert">{specialtyError}{' '}<button type="button" className="underline"
        onClick={() => setSpecialtyRevision(v => v + 1)}>Thử lại</button></p>}
      <BookingStepActions onBack={() => navigate(1)}>
        <button type="button" className={bookingButtonClass} disabled={!specialtyId || !rankReady} onClick={() => navigate(3)}>Tiếp tục</button>
      </BookingStepActions>
    </section>}
    {step === 3 && <BookingScheduleStep embedded slotsScrollable title={mode === 'bhyt' ? 'Chọn lịch khám BHYT' : 'Chọn lịch khám dịch vụ'}
      description={rankName ? specialtyName + ' · ' + rankName : specialtyName} capacityMode="offline" date={date} minDate={today} maxDate={bookingWindow?.latestDate ?? today}
      calendar={bookingWindow && <BookingCalendar key={`${specialtyId}/${searchRankId}`} hospitalId={getStoredAuthSession()?.hospitalId ?? 0} specialtyId={specialtyId}
        date={date} minDate={today} maxDate={bookingWindow.latestDate} loadDates={loadDates}
        onDate={value => { if (value === date) return; setRequestedDate(value); setWindowKey(null); setReviewedWindow(null); setError(''); }} />}
      loading={!daySchedule && !windowError} error={windowError || daySchedule?.error} bookingError={error}
      onRetry={() => setRevision(v => v + 1)} slots={slotOptions}
      selectedSlotId={choice ? choice.id : null} continueDisabled={!choice}
      onBack={() => navigate(2)} onSlot={key => { setWindowKey(key); setReviewedWindow(null); setError(''); }}
      onContinue={() => { if (choice) { setWindowKey(choice.id); setReviewedWindow(toBookingWindow(date, choice.id)); navigate(4); } }} />}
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
          ['Trình độ', rankName || 'Chưa cập nhật'],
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
