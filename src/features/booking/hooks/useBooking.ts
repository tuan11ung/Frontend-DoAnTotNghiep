'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { BookingApiError, bookingApi } from '../api/booking-api';
import type { BookingSlot, BookingSpecialty, BookedAppointment, BookingHospital, BookingPatientProfile } from '../models/types/appointment-booking.types';
import type { BookingMode } from '../types';
import { bookingToday, bookingLastDate } from '../utils/booking-dates';

export function useBooking(initialPatientId: number | undefined, onSwitchMode: (patientId: number) => void) {
  const params = useSearchParams();
  const requestedHospital = params.get('hospitalId');
  // Chuyên khoa do chatbot gợi ý (id trong bảng specialty); chỉ dùng nếu bệnh viện đã chọn có khoa này.
  const requestedSpecialty = params.get('specialtyId');
  const [step, setStep] = useState(initialPatientId === undefined ? 1 : 2);
  const [mode, setMode] = useState<BookingMode>('bhyt');
  const [bootstrap, setBootstrap] = useState<{ loaded: boolean; hospitals: BookingHospital[]; profiles: BookingPatientProfile[]; error?: string; auth?: boolean }>({ loaded: false, hospitals: [], profiles: [] });
  const [patientId, setPatientId] = useState<number | null>(initialPatientId ?? null);
  const patient = bootstrap.profiles.find((profile) => profile.id === patientId);
  const [revision, setRevision] = useState(0);
  const [hospitalId, setHospitalId] = useState<number | null>(null);
  const [specialtyId, setSpecialtyId] = useState<number | 'unknown' | null>(null);
  const [specialtyData, setSpecialtyData] = useState<{ hospitalId: number | null; specialties: BookingSpecialty[]; error?: string }>({ hospitalId: null, specialties: [] });
  const [date, setDate] = useState('');
  const today = bookingToday();
  const [slotData, setSlotData] = useState<{ key: string; slots: BookingSlot[]; error?: string }>({ key: '', slots: [] });
  const [availabilityRevision, setAvailabilityRevision] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState<BookingSlot | null>(null);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const submitting = useRef(false);
  const [error, setError] = useState('');
  const [appointment, setAppointment] = useState<BookedAppointment | null>(null);
  const hospital = bootstrap.hospitals.find((item) => item.id === hospitalId);
  const lastDate = hospital ? bookingLastDate(today, hospital.bookingWeeksAhead) : today;
  const specialty = specialtyData.hospitalId === hospitalId
    ? specialtyData.specialties.find((item) => item.specialtyId === specialtyId)
    : undefined;
  const pendingSpecialty = specialtyId === 'unknown';
  const specialtyName = pendingSpecialty ? 'Không rõ' : specialty?.specialtyName;
  const bookingSpecialtyId = specialty?.specialtyId ?? null;
  const slotKey = `${hospitalId}/${specialtyId}/${date}/${availabilityRevision}`;
  const validDate = Boolean(date && date >= today && date <= lastDate);
  const specialtiesLoading = hospitalId !== null && specialtyData.hospitalId !== hospitalId;
  const slotsLoading = Boolean(specialtyName && validDate && slotData.key !== slotKey);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([bookingApi.profiles(controller.signal), bookingApi.hospitals(controller.signal)]).then(([profiles, hospitals]) => {
      if (controller.signal.aborted) return;
      const self = profiles.find((profile) => profile.relationship === 'SELF');
      setBootstrap({ loaded: true, profiles, hospitals, error: !profiles.length ? 'Chưa có hồ sơ bệnh nhân. Vui lòng tạo hồ sơ trước khi đặt khám.' : undefined });
      const transferredPatient = profiles.find((profile) => profile.id === initialPatientId);
      if (profiles.length && (initialPatientId === undefined ? !self : !transferredPatient)) setStep(1);
      setPatientId((current) => profiles.find((profile) => profile.id === current)?.id
        ?? transferredPatient?.id
        ?? (initialPatientId === undefined ? self?.id ?? null : null));
      const requested = hospitals.find((item) => String(item.id) === requestedHospital);
      setHospitalId(requested?.id ?? null);
    }).catch((caught: unknown) => {
      if (!controller.signal.aborted) setBootstrap({ loaded: true, hospitals: [], profiles: [], auth: caught instanceof BookingApiError && caught.status === 401, error: caught instanceof Error ? caught.message : 'Không thể tải dữ liệu đặt khám.' });
    });
    return () => controller.abort();
  }, [initialPatientId, requestedHospital, revision]);

  useEffect(() => {
    if (hospitalId === null) return;
    const controller = new AbortController();
    bookingApi.specialties(hospitalId, controller.signal).then((specialties) => {
      if (controller.signal.aborted) return;
      setSpecialtyData({ hospitalId, specialties });
      // Chọn sẵn chuyên khoa chatbot gợi ý nếu bệnh viện này có khoa đó.
      const suggested = specialties.find((item) => String(item.specialtyId) === requestedSpecialty);
      if (suggested !== undefined) setSpecialtyId(suggested.specialtyId);
    }).catch((caught: unknown) => {
      if (!controller.signal.aborted) setSpecialtyData({ hospitalId, specialties: [], error: caught instanceof Error ? caught.message : 'Không thể tải chuyên khoa.' });
    });
    return () => controller.abort();
  }, [hospitalId, requestedSpecialty]);

  useEffect(() => {
    if (!hospital || !specialtyName || !validDate || appointment) return;
    const controller = new AbortController();
    bookingApi.slots(hospital.id, bookingSpecialtyId, date, date, controller.signal).then((slots) => {
      if (!controller.signal.aborted) setSlotData({ key: slotKey, slots });
    }).catch((caught: unknown) => {
      if (!controller.signal.aborted) setSlotData({ key: slotKey, slots: [], error: caught instanceof Error ? caught.message : 'Không thể tải khung giờ.' });
    });
    return () => controller.abort();
  }, [hospital, specialtyName, bookingSpecialtyId, date, slotKey, validDate, appointment]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting.current || !hospital || !specialtyName || !selectedSlot || !patient || !validDate || slotData.key !== slotKey) return;
    const appointReason = reason.trim();
    if (!appointReason || appointReason.length > 500) { setError('Vui lòng nhập lý do khám, tối đa 500 ký tự.'); return; }
    submitting.current = true;
    setSaving(true);
    setError('');
    try {
      const result = await bookingApi.create({ hospitalId: hospital.id, patientId: patient.id, specialtyId: bookingSpecialtyId, window: selectedSlot.window, appointReason });
      setAppointment(result);
      setStep(5);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Không thể tạo lịch khám.');
      if (caught instanceof BookingApiError && [
        'SLOT_FULL', 'APPOINTMENT_SLOT_UNAVAILABLE', 'APPOINTMENT_SLOT_NOT_FOUND',
        'APPOINTMENT_ROOM_UNAVAILABLE', 'APPOINTMENT_DOCTOR_UNAVAILABLE',
      ].includes(caught.code ?? '')) {
        setSelectedSlot(null);
        setAvailabilityRevision((value) => value + 1);
        setStep(3);
      }
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  };


  const retryBootstrap = () => setRevision(value => value + 1);
  const selectPatient = (id: string) => { if (Number(id) === patientId) return; setPatientId(Number(id)); setStep(1); setError(''); };
  const continueMode = () => {
    if (!patient) return;
    if (mode === 'bhyt') setStep(2);
    else onSwitchMode(patient.id);
  };
  const selectHospital = (id: number) => {
    if (id === hospitalId) return;
    setStep(2);
    setHospitalId(id);
    setSpecialtyId(null);
    setDate('');
    setSelectedSlot(null);
    setSlotData({ key: '', slots: [] });
    setError('');
  };
  const selectSpecialty = (id: number | 'unknown') => {
    if (id === specialtyId) return;
    setStep(2);
    setSpecialtyId(id);
    setDate('');
    setSelectedSlot(null);
    setSlotData({ key: '', slots: [] });
    setError('');
  };
  const selectDate = (value: string) => {
    if (value === date) return;
    setStep(3);
    setSlotData({ key: '', slots: [] });
    setDate(value);
    setSelectedSlot(null);
    setError('');
  };
  const selectSlot = (slot: BookingSlot) => { if (slot === selectedSlot) return; setStep(3); setSelectedSlot(slot); setError(''); };
  const backToMode = () => setStep(1);
  const continueToSchedule = () => setStep(3);
  const backToSelection = () => { setError(''); setStep(2); };
  const continueToConfirmation = () => { if (selectedSlot && validDate && slotData.key === slotKey) setStep(4); };
  const backToSchedule = () => { setStep(3); setError(''); };
  const reset = () => {
    setAppointment(null);
    setSelectedSlot(null);
    setSlotData({ key: '', slots: [] });
    setReason('');
    setError('');
    setDate('');
    setStep(2);
  };

  return {
    step, mode, setMode: (value: BookingMode) => { if (value === mode) return; setMode(value); setStep(1); setError(''); }, bootstrap, patient, hospitalId, specialtyId,
    specialtyData, today, slotData, availabilityRevision, selectedSlot,
    reason, setReason, saving, error, appointment, hospital, lastDate,
    pendingSpecialty, specialtyName, bookingSpecialtyId, slotKey,
    validDate, specialtiesLoading, slotsLoading, date, submit,
    retryBootstrap, selectPatient, continueMode, selectHospital, selectSpecialty,
    selectDate, selectSlot, backToMode, continueToSchedule, backToSelection,
    continueToConfirmation, backToSchedule, reset,
  };
}
