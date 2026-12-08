'use client';

import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { bookingApi } from './api/booking-api';
import { serviceBookingApi, type ServiceRank, type ServiceSpecialty } from './api/service-booking-api';
import type { BookingSlot, BookedAppointment, BookingHospital, BookingPatientProfile } from './models/types/appointment-booking.types';
import { getDoctorQualification, type DoctorQualification } from './models/doctor-qualification';
import { toBookingTarget } from './models/booking-patient';
import { bookingToday, bookingLastDate } from './utils/booking-dates';
import { BookingCalendar } from './components/BookingCalendar';
import { BookingOnePageForm } from './components/BookingOnePageForm';
import { toPatientChoice } from './components/booking-patient-choice';
import { BookingSuccessStep } from './components/BookingSuccessStep';
import { toBookingSlotOption } from './api/booking-adapters';
import type { BookingModeHandoff } from './BookingPage';

/** Trình độ đã chọn ứng với dòng nào trong danh mục rank của hệ thống. */
function findRankId(ranks: ServiceRank[], qualification: DoctorQualification | null): number | null {
  if (qualification === null) return null;
  for (const rank of ranks) {
    if (getDoctorQualification(rank.name) === qualification || getDoctorQualification(rank.code) === qualification) return rank.id;
  }
  return null;
}

export function ServiceBookingFlow({ initialPatientId, onSwitchMode }: { initialPatientId?: number; onSwitchMode: (kept: BookingModeHandoff) => void }) {
  const params = useSearchParams();
  const requestedHospital = params.get('hospitalId'); const requestedSpecialty = params.get('specialtyId');
  const requestedMode = params.get('mode');
  const [mode, setMode] = useState<'bhyt' | 'demand' | null>(
    initialPatientId !== undefined || requestedMode === 'service' || requestedMode === 'demand' ? 'demand' : null,
  );
  const [bootstrap, setBootstrap] = useState<{ profiles: BookingPatientProfile[]; hospitals: BookingHospital[] } | null>(null);
  const [revision, setRevision] = useState(0); const [error, setError] = useState('');
  const [patientId, setPatientId] = useState<number | null>(initialPatientId ?? null); const [hospitalId, setHospitalId] = useState<number | null>(null);
  const [specialtyId, setSpecialtyId] = useState<number | 'unknown' | null>(null);
  const [qualification, setQualification] = useState<DoctorQualification | null>(null);
  const [specialties, setSpecialties] = useState<{ hospitalId: number; items: ServiceSpecialty[]; error?: string } | null>(null);
  const [date, setDate] = useState('');
  const [ranks, setRanks] = useState<{ items: ServiceRank[]; error?: string } | null>(null);
  const [availability, setAvailability] = useState<{ key: string; slots: BookingSlot[]; error?: string } | null>(null);
  const [slot, setSlot] = useState<BookingSlot | null>(null); const [slotRevision, setSlotRevision] = useState(0);
  const [reason, setReason] = useState(''); const [saving, setSaving] = useState(false); const submitting = useRef(false);
  const [appointment, setAppointment] = useState<BookedAppointment | null>(null);
  const patient = bootstrap?.profiles.find(p => p.id === patientId); const hospital = bootstrap?.hospitals.find(h => h.id === hospitalId);
  const specialty = specialties?.hospitalId === hospitalId ? specialties.items.find(s => s.specialtyId === specialtyId) : undefined;
  const pendingSpecialty = specialtyId === 'unknown';
  const specialtyName = pendingSpecialty ? 'Chưa xác định chuyên khoa' : specialty?.name;
  const today = bookingToday(); const lastDate = hospital ? bookingLastDate(today, hospital.bookingWeeksAhead) : today;
  const selectedSpecialty = typeof specialtyId === 'number' ? specialtyId : null;
  const rankId = ranks === null ? null : findRankId(ranks.items, qualification);
  const key = [hospitalId, selectedSpecialty, rankId, date, slotRevision].join('/');
  const validDate = date >= today && date <= lastDate;
  const currentSlots = availability !== null && availability.key === key ? availability.slots : [];
  const slots = currentSlots.filter(item => item.remainingCapacity === undefined || item.remainingCapacity === null || item.remainingCapacity > 0);
  function toSlotOption(item: BookingSlot) {
    const option = toBookingSlotOption(item);
    // Chờ phân khoa thì chưa biết phòng nào, không hiển thị số chỗ còn
    if (pendingSpecialty) return { ...option, remainingCapacity: undefined };
    return option;
  }

  const loadDates = useCallback(async (fromDate: string, toDate: string, signal: AbortSignal) => {
    if (hospitalId === null || rankId === null) return [];
    const items = await serviceBookingApi.windows({ hospitalId, specialtyId: selectedSpecialty, rankId, fromDate, toDate }, signal);
    const dates = new Set<string>();
    for (const item of items) {
      if (item.remainingCapacity === undefined || item.remainingCapacity === null || item.remainingCapacity > 0) dates.add(item.window.appointmentDate);
    }
    return [...dates];
  }, [hospitalId, selectedSpecialty, rankId]);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([bookingApi.profiles(controller.signal), bookingApi.hospitals(controller.signal)]).then(([profiles, hospitals]) => {
      if (controller.signal.aborted) return;
      if (!profiles.length) throw new Error('Chưa có hồ sơ người khám. Vui lòng tạo hồ sơ trước.');
      setBootstrap({ profiles, hospitals });
      const transferredPatient = profiles.find(p => p.id === initialPatientId);
      setPatientId(current => profiles.find(p => p.id === current)?.id
        ?? transferredPatient?.id
        ?? (initialPatientId === undefined ? (profiles.find(p => p.relationship === 'SELF') ?? profiles[0]).id : null));
      setHospitalId(hospitals.find(h => String(h.id) === requestedHospital)?.id ?? null); setError('');
    }).catch(e => { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Không thể tải dữ liệu đặt khám.'); });
    return () => controller.abort();
  }, [initialPatientId, requestedHospital, revision]);

  useEffect(() => {
    if (hospitalId === null) return;
    const controller = new AbortController();
    serviceBookingApi.specialties(hospitalId, controller.signal).then(items => {
      if (!controller.signal.aborted) {
        setSpecialties({ hospitalId, items });
        setSpecialtyId(items.find(s => String(s.specialtyId) === requestedSpecialty)?.specialtyId ?? null);
      }
    }).catch(e => { if (!controller.signal.aborted) setSpecialties({ hospitalId, items: [], error: e instanceof Error ? e.message : 'Không thể tải chuyên khoa.' }); });
    return () => controller.abort();
  }, [hospitalId, requestedSpecialty, revision]);

  useEffect(() => {
    const controller = new AbortController();
    serviceBookingApi.ranks(controller.signal).then(items => {
      if (!controller.signal.aborted) setRanks({ items });
    }).catch(e => { if (!controller.signal.aborted) setRanks({ items: [], error: e instanceof Error ? e.message : 'Không thể tải danh mục trình độ.' }); });
    return () => controller.abort();
  }, [revision]);

  useEffect(() => {
    if (hospitalId === null || rankId === null || !validDate || appointment) return;
    const controller = new AbortController();
    serviceBookingApi.windows({ hospitalId, specialtyId: selectedSpecialty, rankId, fromDate: date, toDate: date }, controller.signal).then(items => {
      if (!Array.isArray(items)) throw new Error('Dữ liệu khung giờ không hợp lệ.');
      if (!controller.signal.aborted) setAvailability({ key, slots: items });
    }).catch(e => { if (!controller.signal.aborted) setAvailability({ key, slots: [], error: e instanceof Error ? e.message : 'Không thể tải khung giờ.' }); });
    return () => controller.abort();
  }, [hospitalId, date, validDate, key, appointment, selectedSpecialty, rankId]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (submitting.current || !patient || !hospital || !slot || rankId === null || !validDate) return;
    const selectedId = toBookingSlotOption(slot).id;
    if (!slots.some(item => toBookingSlotOption(item).id === selectedId)) return;
    if (!reason.trim() || reason.trim().length > 500) { setError('Nhập lý do khám từ 1 đến 500 ký tự.'); return; }
    submitting.current = true; setSaving(true); setError('');
    try {
      setAppointment(await serviceBookingApi.create({
        hospitalId: hospital.id, patientId: patient.id, specialtyId: selectedSpecialty, rankId,
        window: slot.window, appointReason: reason.trim(),
      }));
    }
    catch (e) {
      setError(e instanceof Error ? e.message : 'Không thể tạo lịch. Vui lòng kiểm tra danh sách lịch trước khi thử lại.');
      setSlot(null); setSlotRevision(v => v + 1);
    } finally { submitting.current = false; setSaving(false); }
  }

  const resetSchedule = () => { setSlot(null); setDate(''); setError(''); };
  const scheduleLockedMessage = !mode ? 'Chọn hình thức khám trước'
    : !hospital ? 'Chọn cơ sở y tế và chuyên khoa trước'
      : !specialtyName ? 'Chọn chuyên khoa trước'
        : rankId === null ? 'Chọn trình độ bác sĩ trước' : undefined;
  const slotsReady = validDate && rankId !== null && availability !== null && availability.key === key;

  return <main className="min-h-screen bg-slate-50/60">
    <div className={`${publicContentWidth} py-6 sm:py-8`}>
    {error && !bootstrap && <div role="alert" className="rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-700">{error} <button type="button" className="ml-3 font-bold" onClick={() => setRevision(v => v + 1)}>Thử lại</button><Link href="/patient/login" className="ml-3 underline">Đăng nhập</Link></div>}
    {!bootstrap && !error && <p role="status" className="rounded-xl bg-white p-6 text-sm text-slate-500">Đang tải thông tin đặt khám…</p>}
    {bootstrap && (appointment
      ? <BookingSuccessStep service appointment={appointment} specialtyName={specialty?.name ?? ''} onReset={() => { setAppointment(null); setSlot(null); setReason(''); setSlotRevision(v => v + 1); }} />
      : <BookingOnePageForm<number, number | 'unknown'>
        profiles={bootstrap.profiles.map(p => toPatientChoice(toBookingTarget(p)))}
        currentProfile={patient ? toPatientChoice(toBookingTarget(patient)) : undefined}
        onProfile={id => { if (Number(id) === patientId) return; setPatientId(Number(id)); setError(''); }}
        mode={mode}
        onMode={value => {
          if (value === 'bhyt') onSwitchMode({ patientId: patient?.id, hospitalId, specialtyId });
          else if (value !== mode) { setMode(value); setError(''); }
        }}
        hospitals={bootstrap.hospitals}
        hospitalId={hospitalId}
        onHospital={id => { if (id === hospitalId) return; setHospitalId(id); setSpecialtyId(null); resetSchedule(); }}
        specialties={[{ id: 'unknown', name: 'Không rõ' },
          ...(specialties?.hospitalId === hospitalId ? specialties.items : []).map(s => ({ id: s.specialtyId, name: s.name }))]}
        specialtyId={specialtyId}
        onSpecialty={id => { if (id === specialtyId) return; setSpecialtyId(id); resetSchedule(); }}
        specialtiesLoading={hospitalId !== null && specialties?.hospitalId !== hospitalId}
        specialtyError={specialties?.hospitalId === hospitalId ? specialties.error : undefined}
        qualification={mode !== 'demand' ? undefined : { value: qualification, available: ranks === null || ranks.error !== undefined || rankId !== null, onSelect: value => { if (value === qualification) return; setQualification(value); resetSchedule(); } }}
        scheduleLockedMessage={scheduleLockedMessage}
        calendar={!scheduleLockedMessage && hospital
          ? <BookingCalendar key={`${hospitalId}/${specialtyId}/${rankId}/${slotRevision}`} hospitalId={hospital.id} specialtyId={selectedSpecialty} date={date} minDate={today} maxDate={lastDate} loadDates={loadDates} dayLabels="today" onDate={value => { if (value === date) return; setDate(value); setSlot(null); setError(''); }} />
          : <BookingCalendar disabled hospitalId={0} specialtyId={null} date="" minDate={today} maxDate={today} onDate={() => undefined} dayLabels="today" />}
        date={date}
        slots={slots.map(toSlotOption)}
        selectedSlotId={slot ? toBookingSlotOption(slot).id : null}
        onSlot={id => {
          const selected = slots.find(item => toBookingSlotOption(item).id === id);
          if (!selected) return;
          if (slot !== null && toBookingSlotOption(slot).id === id) return;
          setSlot(selected); setError('');
        }}
        slotsLoading={validDate && rankId !== null && (availability === null || availability.key !== key)}
        slotsError={date && !validDate ? 'Ngày khám nằm ngoài thời gian cơ sở cho phép đặt.' : availability !== null && availability.key === key ? availability.error : undefined}
        onRetrySlots={() => setSlotRevision(value => value + 1)}
        emptySlotsMessage="Chưa có lịch phù hợp ngày và trình độ đã chọn. Vui lòng chọn ngày hoặc trình độ khác."
        reason={reason}
        onReason={setReason}
        error={error || undefined}
        saving={saving}
        canSubmit={Boolean(patient && hospital && specialtyName && slot && slotsReady && reason.trim())}
        submitLabel={pendingSpecialty ? 'Gửi yêu cầu đặt khám' : 'Xác nhận đặt lịch'}
        savingLabel="Đang đặt lịch…"
        onSubmit={submit}
      />)}
  </div></main>;
}
