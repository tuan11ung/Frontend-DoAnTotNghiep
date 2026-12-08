'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { serviceBookingApi, type ServiceRank, type ServiceSpecialty } from '../api/service-booking-api';
import { toBookingSlotOption } from '../api/booking-adapters';
import type { BookingSlot, BookedAppointment, BookingHospital, BookingPatientProfile } from '../models/types/appointment-booking.types';
import type { BookingInitialData } from '../models/types/booking-view.types';
import { getDoctorQualification, type DoctorQualification } from '../models/doctor-qualification';
import type { BookingMode } from '../types';
import { bookingToday, bookingLastDate } from '../utils/booking-dates';
import { findRequestedHospitalId, loadBookingData } from './load-booking-data';

function errorMessage(caught: unknown, fallback: string): string {
  if (caught instanceof Error) {
    return caught.message;
  }
  return fallback;
}

/** Khung không trả số chỗ thì coi như còn chỗ. */
function hasFreeCapacity(slot: BookingSlot): boolean {
  if (slot.remainingCapacity === undefined || slot.remainingCapacity === null) {
    return true;
  }
  return slot.remainingCapacity > 0;
}

/** Trình độ đã chọn ứng với dòng nào trong danh mục rank của hệ thống. */
function findRankId(ranks: ServiceRank[], qualification: DoctorQualification | null): number | null {
  if (qualification === null) {
    return null;
  }
  for (const rank of ranks) {
    if (getDoctorQualification(rank.name) === qualification || getDoctorQualification(rank.code) === qualification) {
      return rank.id;
    }
  }
  return null;
}

/**
 * Người khám được chọn sau khi tải hồ sơ, theo thứ tự ưu tiên: người đang chọn, người chuyển từ luồng BHYT sang,
 * rồi hồ sơ bản thân. Có người chuyển sang nhưng không còn hồ sơ thì để trống cho người dùng tự chọn.
 */
function chooseInitialPatientId(
  profiles: BookingPatientProfile[],
  currentId: number | null,
  transferredId: number | undefined,
): number | null {
  const current = profiles.find((profile) => profile.id === currentId);
  if (current) {
    return current.id;
  }
  const transferred = profiles.find((profile) => profile.id === transferredId);
  if (transferred) {
    return transferred.id;
  }
  if (transferredId !== undefined) {
    return null;
  }
  const self = profiles.find((profile) => profile.relationship === 'SELF');
  if (self) {
    return self.id;
  }
  return profiles[0].id;
}

/** State và xử lý của luồng khám theo yêu cầu (tương tự useBooking của luồng BHYT). */
export function useServiceBooking(initialPatientId: number | undefined, initialData?: BookingInitialData) {
  const params = useSearchParams();
  const requestedHospital = params.get('hospitalId');
  const requestedSpecialty = params.get('specialtyId');
  const requestedMode = params.get('mode');

  const [mode, setMode] = useState<BookingMode | null>(() => {
    if (initialPatientId !== undefined || requestedMode === 'service' || requestedMode === 'demand') {
      return 'demand';
    }
    return null;
  });
  // Giữ nguyên giá trị lúc tạo component, giống một field final.
  const [cachedData] = useState(initialData);
  const [bootstrap, setBootstrap] = useState<BookingInitialData | null>(() => {
    if (cachedData) {
      return cachedData;
    }
    return null;
  });
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState('');
  const [patientId, setPatientId] = useState<number | null>(() => {
    if (initialPatientId === undefined) {
      return null;
    }
    return initialPatientId;
  });
  const [hospitalId, setHospitalId] = useState<number | null>(() => findRequestedHospitalId(cachedData, requestedHospital));
  const [specialtyId, setSpecialtyId] = useState<number | 'unknown' | null>(null);
  const [qualification, setQualification] = useState<DoctorQualification | null>(null);
  const [specialties, setSpecialties] = useState<{ hospitalId: number; items: ServiceSpecialty[]; error?: string } | null>(null);
  const [date, setDate] = useState('');
  const [ranks, setRanks] = useState<{ items: ServiceRank[]; error?: string } | null>(null);
  const [availability, setAvailability] = useState<{ key: string; slots: BookingSlot[]; error?: string } | null>(null);
  const [slot, setSlot] = useState<BookingSlot | null>(null);
  const [slotRevision, setSlotRevision] = useState(0);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const submitting = useRef(false);
  const [appointment, setAppointment] = useState<BookedAppointment | null>(null);

  // Các giá trị dưới đây được tính lại từ state mỗi lần render.
  let patient: BookingPatientProfile | undefined;
  let hospital: BookingHospital | undefined;
  let profiles: BookingPatientProfile[] = [];
  let hospitals: BookingHospital[] = [];
  if (bootstrap) {
    profiles = bootstrap.profiles;
    hospitals = bootstrap.hospitals;
    patient = profiles.find((item) => item.id === patientId);
    hospital = hospitals.find((item) => item.id === hospitalId);
  }

  // Dữ liệu chuyên khoa đang giữ có thể còn là của cơ sở chọn trước đó.
  let specialtyList: ServiceSpecialty[] = [];
  let specialtyError: string | undefined;
  let specialtiesLoading = hospitalId !== null;
  if (specialties && specialties.hospitalId === hospitalId) {
    specialtyList = specialties.items;
    specialtyError = specialties.error;
    specialtiesLoading = false;
  }
  const specialty = specialtyList.find((item) => item.specialtyId === specialtyId);
  const pendingSpecialty = specialtyId === 'unknown';
  let specialtyName: string | undefined;
  if (pendingSpecialty) {
    specialtyName = 'Chưa xác định chuyên khoa';
  } else if (specialty) {
    specialtyName = specialty.name;
  }
  let selectedSpecialty: number | null = null;
  if (typeof specialtyId === 'number') {
    selectedSpecialty = specialtyId;
  }

  const today = bookingToday();
  let lastDate = today;
  if (hospital) {
    lastDate = bookingLastDate(today, hospital.bookingWeeksAhead);
  }
  const validDate = date >= today && date <= lastDate;

  let rankId: number | null = null;
  let qualificationAvailable = true;
  if (ranks) {
    rankId = findRankId(ranks.items, qualification);
    // Chỉ báo "chưa có lịch cho trình độ này" khi danh mục đã tải thành công.
    qualificationAvailable = ranks.error !== undefined || rankId !== null;
  }

  const key = [hospitalId, selectedSpecialty, rankId, date, slotRevision].join('/');
  let slots: BookingSlot[] = [];
  let slotsLoadError: string | undefined;
  let slotsLoaded = false;
  if (availability && availability.key === key) {
    slots = availability.slots.filter(hasFreeCapacity);
    slotsLoadError = availability.error;
    slotsLoaded = true;
  }
  const slotsLoading = validDate && rankId !== null && !slotsLoaded;
  const slotsReady = validDate && rankId !== null && slotsLoaded;

  const loadDates = useCallback(async (fromDate: string, toDate: string, signal: AbortSignal) => {
    if (hospitalId === null || rankId === null) {
      return [];
    }
    const items = await serviceBookingApi.windows({ hospitalId, specialtyId: selectedSpecialty, rankId, fromDate, toDate }, signal);
    const dates = new Set<string>();
    for (const item of items) {
      if (hasFreeCapacity(item)) {
        dates.add(item.window.appointmentDate);
      }
    }
    return Array.from(dates);
  }, [hospitalId, selectedSpecialty, rankId]);

  useEffect(() => {
    const controller = new AbortController();
    loadBookingData(cachedData, controller.signal).then((data) => {
      const loadedProfiles = data.profiles;
      const loadedHospitals = data.hospitals;
      if (controller.signal.aborted) {
        return;
      }
      if (loadedProfiles.length === 0) {
        throw new Error('Chưa có hồ sơ người khám. Vui lòng tạo hồ sơ trước.');
      }
      setBootstrap({ profiles: loadedProfiles, hospitals: loadedHospitals });
      setPatientId((currentId) => chooseInitialPatientId(loadedProfiles, currentId, initialPatientId));
      const requested = loadedHospitals.find((item) => String(item.id) === requestedHospital);
      if (requested) {
        setHospitalId(requested.id);
      } else {
        setHospitalId(null);
      }
      setError('');
    }).catch((caught: unknown) => {
      if (!controller.signal.aborted) {
        setError(errorMessage(caught, 'Không thể tải dữ liệu đặt khám.'));
      }
    });
    return () => controller.abort();
  }, [cachedData, initialPatientId, requestedHospital, revision]);

  useEffect(() => {
    if (hospitalId === null) {
      return;
    }
    const controller = new AbortController();
    serviceBookingApi.specialties(hospitalId, controller.signal).then((items) => {
      if (controller.signal.aborted) {
        return;
      }
      setSpecialties({ hospitalId, items });
      const requested = items.find((item) => String(item.specialtyId) === requestedSpecialty);
      if (requested) {
        setSpecialtyId(requested.specialtyId);
      } else if (requestedSpecialty === 'unknown') {
        setSpecialtyId('unknown');
      } else {
        setSpecialtyId(null);
      }
    }).catch((caught: unknown) => {
      if (!controller.signal.aborted) {
        setSpecialties({ hospitalId, items: [], error: errorMessage(caught, 'Không thể tải chuyên khoa.') });
      }
    });
    return () => controller.abort();
  }, [hospitalId, requestedSpecialty, revision]);

  useEffect(() => {
    const controller = new AbortController();
    serviceBookingApi.ranks(controller.signal).then((items) => {
      if (!controller.signal.aborted) {
        setRanks({ items });
      }
    }).catch((caught: unknown) => {
      if (!controller.signal.aborted) {
        setRanks({ items: [], error: errorMessage(caught, 'Không thể tải danh mục trình độ.') });
      }
    });
    return () => controller.abort();
  }, [revision]);

  useEffect(() => {
    if (hospitalId === null || rankId === null || !validDate || appointment) {
      return;
    }
    const controller = new AbortController();
    const filters = { hospitalId, specialtyId: selectedSpecialty, rankId, fromDate: date, toDate: date };
    serviceBookingApi.windows(filters, controller.signal).then((items) => {
      if (!Array.isArray(items)) {
        throw new Error('Dữ liệu khung giờ không hợp lệ.');
      }
      if (!controller.signal.aborted) {
        setAvailability({ key, slots: items });
      }
    }).catch((caught: unknown) => {
      if (!controller.signal.aborted) {
        setAvailability({ key, slots: [], error: errorMessage(caught, 'Không thể tải khung giờ.') });
      }
    });
    return () => controller.abort();
  }, [hospitalId, date, validDate, key, appointment, selectedSpecialty, rankId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !patient || !hospital || !slot || rankId === null || !validDate) {
      return;
    }
    const selectedId = toBookingSlotOption(slot).id;
    if (!slots.some((item) => toBookingSlotOption(item).id === selectedId)) {
      return;
    }
    const appointReason = reason.trim();
    if (!appointReason || appointReason.length > 500) {
      setError('Nhập lý do khám từ 1 đến 500 ký tự.');
      return;
    }
    submitting.current = true;
    setSaving(true);
    setError('');
    try {
      const created = await serviceBookingApi.create({
        hospitalId: hospital.id, patientId: patient.id, specialtyId: selectedSpecialty, rankId,
        window: slot.window, appointReason,
      });
      setAppointment(created);
    } catch (caught) {
      setError(errorMessage(caught, 'Không thể tạo lịch. Vui lòng kiểm tra danh sách lịch trước khi thử lại.'));
      setSlot(null);
      setSlotRevision((value) => value + 1);
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  }

  /** Đổi cơ sở, chuyên khoa hoặc trình độ thì ngày và khung giờ đã chọn không còn đúng. */
  function resetSchedule() {
    setSlot(null);
    setDate('');
    setError('');
  }

  function selectPatient(id: string) {
    if (Number(id) === patientId) {
      return;
    }
    setPatientId(Number(id));
    setError('');
  }

  function selectMode(value: BookingMode) {
    if (value === mode) {
      return;
    }
    setMode(value);
    setError('');
  }

  function selectHospital(id: number) {
    if (id === hospitalId) {
      return;
    }
    setHospitalId(id);
    setSpecialtyId(null);
    resetSchedule();
  }

  function selectSpecialty(id: number | 'unknown') {
    if (id === specialtyId) {
      return;
    }
    setSpecialtyId(id);
    resetSchedule();
  }

  function selectQualification(value: DoctorQualification) {
    if (value === qualification) {
      return;
    }
    setQualification(value);
    resetSchedule();
  }

  function selectDate(value: string) {
    if (value === date) {
      return;
    }
    setDate(value);
    setSlot(null);
    setError('');
  }

  function selectSlot(id: string) {
    const selected = slots.find((item) => toBookingSlotOption(item).id === id);
    if (!selected) {
      return;
    }
    if (slot !== null && toBookingSlotOption(slot).id === id) {
      return;
    }
    setSlot(selected);
    setError('');
  }

  function retryBootstrap() {
    setRevision((value) => value + 1);
  }

  function retrySlots() {
    setSlotRevision((value) => value + 1);
  }

  function reset() {
    setAppointment(null);
    setSlot(null);
    setReason('');
    setSlotRevision((value) => value + 1);
  }

  return {
    loaded: bootstrap !== null, profiles, hospitals, patient, hospital, mode, hospitalId,
    specialtyId, specialtyList, specialty, specialtyName, selectedSpecialty, pendingSpecialty,
    specialtyError, specialtiesLoading, qualification, qualificationAvailable, rankId,
    today, lastDate, date, validDate, loadDates, slots, slot, slotRevision, slotsLoadError,
    slotsLoading, slotsReady, reason, setReason, saving, error, appointment,
    submit, selectPatient, selectMode, selectHospital, selectSpecialty, selectQualification,
    selectDate, selectSlot, retryBootstrap, retrySlots, reset,
  };
}
