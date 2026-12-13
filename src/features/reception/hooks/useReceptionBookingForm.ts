'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getStoredAuthSession } from '@/src/features/auth/auth-storage';
import { useRankPrices } from '@/src/features/booking/hooks/useRankPrices';
import { findRankId } from '@/src/features/booking/models/booking-rules';
import type { DoctorQualification } from '@/src/features/booking/models/doctor-qualification';
import type { BookingSlot, BookingWindow } from '@/src/features/booking/models/types/appointment-booking.types';
import type { BookingSlotOption } from '@/src/features/booking/models/types/booking-view.types';
import type { BookingMode } from '@/src/features/booking/types';
import { bookingToday } from '@/src/features/booking/utils/booking-dates';
import type { ReceptionPatient, ReceptionRank } from '../api/reception-api';
import { receptionError } from '../components/reception-ui';
import { useReceptionData } from '../ReceptionDataProvider';
import { businessClock } from '../utils/reception-slot-windows';

/** Tải lại khung giờ mỗi phút để số chỗ còn và giờ đã qua luôn đúng. */
const REFRESH_INTERVAL_MS = 60_000;

/** Id khung giờ có dạng "giờBắt đầu/giờKết thúc"; ghép với ngày thành khung giờ gửi lên BE. */
function toBookingWindow(date: string, key: string): BookingWindow {
  const [startTime, endTime] = key.split('/');
  let session: 'MORNING' | 'AFTERNOON' = 'AFTERNOON';
  if (Number(startTime.slice(0, 2)) < 12) {
    session = 'MORNING';
  }
  return { appointmentDate: date, session, startTime, endTime };
}

/** Số chỗ còn lại; không trả số chỗ thì coi như hết chỗ (lễ tân chỉ đặt khung chắc chắn còn chỗ). */
function remainingOf(slot: BookingSlot): number {
  if (slot.remainingCapacity === undefined || slot.remainingCapacity === null) {
    return 0;
  }
  return slot.remainingCapacity;
}

/** Khung giờ hôm nay đã kết thúc thì không đặt được nữa. */
function hasPassed(date: string, today: string, endTime: string, currentTime: string): boolean {
  return date === today && endTime.slice(0, 8) <= currentTime;
}

/** Dựng danh sách khung giờ hiển thị cho một ngày: khung hết chỗ hoặc đã qua giờ vẫn hiện nhưng bị khóa. */
function buildSlotOptions(windows: BookingSlot[], date: string, today: string, currentTime: string): BookingSlotOption[] {
  const options: BookingSlotOption[] = [];
  for (const item of windows) {
    if (item.window.appointmentDate !== date) {
      continue;
    }
    const { startTime, endTime, session } = item.window;
    const remaining = remainingOf(item);
    const passed = hasPassed(date, today, endTime, currentTime);
    const available = remaining > 0 && !passed;
    let detail: string | undefined;
    if (!available && passed) {
      detail = 'Đã qua giờ';
    } else if (!available) {
      detail = 'Hết chỗ';
    }
    let remainingCapacity: number | undefined;
    if (available) {
      remainingCapacity = remaining;
    }
    options.push({
      id: startTime + '/' + endTime,
      appointmentDate: date,
      startTime,
      endTime,
      session,
      remainingCapacity,
      current: date === today && startTime.slice(0, 8) <= currentTime && currentTime < endTime.slice(0, 8),
      disabled: !available,
      detail,
    });
  }
  options.sort((left, right) => left.id.localeCompare(right.id));
  return options;
}

interface Params {
  patient: ReceptionPatient;
  visible: boolean;
  onBusyChange?: (busy: boolean) => void;
  onBooked: (patientName: string, appointmentCode: string) => void;
}

/** State và xử lý của form đăng ký khám tại quầy (cơ sở và người khám đã cố định). */
export function useReceptionBookingForm({ patient, visible, onBusyChange, onBooked }: Params) {
  const { api } = useReceptionData();
  const submitting = useRef(false);

  const [mode, setMode] = useState<BookingMode | null>(null);
  const [specialtyId, setSpecialtyId] = useState<number | null>(null);
  const [qualification, setQualification] = useState<DoctorQualification | null>(null);
  const [ranks, setRanks] = useState<ReceptionRank[] | null>(null);
  const [rankError, setRankError] = useState('');
  const [rankRevision, setRankRevision] = useState(0);
  const [requestedDate, setRequestedDate] = useState('');
  const [windowKey, setWindowKey] = useState<string | null>(null);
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

  useEffect(() => {
    if (onBusyChange) {
      onBusyChange(busy);
    }
  }, [busy, onBusyChange]);
  useEffect(() => {
    return () => {
      if (onBusyChange) {
        onBusyChange(false);
      }
    };
  }, [onBusyChange]);

  // Ngày hôm nay và ngày xa nhất đặt được do BE quy định; chưa tải xong thì tạm dùng ngày của máy.
  let today = bookingToday();
  let latestDate = today;
  if (bookingWindow) {
    today = bookingWindow.today;
    latestDate = bookingWindow.latestDate;
  }
  let date = today;
  if (requestedDate !== '' && bookingWindow && requestedDate >= today && requestedDate <= latestDate) {
    date = requestedDate;
  }

  const serviceType = mode === 'bhyt' ? 'BHYT' : 'SERVICE';
  // Khám theo yêu cầu luôn phải chọn trình độ, khám BHYT thì không có trình độ.
  const needsQualification = mode === 'demand';
  let rankId: number | null = null;
  let qualificationAvailable = true;
  if (needsQualification && ranks !== null) {
    rankId = findRankId(ranks, qualification);
    // Chỉ báo "chưa có lịch cho trình độ này" khi danh mục đã tải thành công.
    qualificationAvailable = rankError !== '' || rankId !== null;
  }
  const searchRankId = rankId;
  const hasMode = mode !== null;
  const hasSpecialty = specialtyId !== null;
  const hasQualification = !needsQualification || rankId !== null;
  const scheduleReady = hasMode && hasSpecialty && hasQualification;
  const showSchedule = visible && scheduleReady;

  const loadDates = useCallback(async (fromDate: string, toDate: string, signal: AbortSignal): Promise<string[]> => {
    if (specialtyId === null || !scheduleReady) {
      return [];
    }
    const items = await api.windows({ serviceType, specialtyId, rankId: searchRankId, fromDate, toDate }, signal);
    const time = businessClock();
    const dates = new Set<string>();
    for (const item of items) {
      const available = remainingOf(item) > 0 && !hasPassed(item.window.appointmentDate, today, item.window.endTime, time);
      if (available) {
        dates.add(item.window.appointmentDate);
      }
    }
    return Array.from(dates);
  }, [api, specialtyId, serviceType, searchRankId, scheduleReady, today]);

  // Khoảng ngày được đặt
  useEffect(() => {
    if (!visible) {
      return;
    }
    const controller = new AbortController();
    api.bookingWindow(controller.signal).then((result) => {
      if (controller.signal.aborted) {
        return;
      }
      setBookingWindow((previous) => {
        if (previous && previous.today === result.today && previous.latestDate === result.latestDate) {
          return previous;
        }
        return result;
      });
      setWindowError('');
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) {
        setWindowError(receptionError(cause));
      }
    });
    return () => controller.abort();
  }, [api, revision, visible]);

  // Chuyên khoa của cơ sở đang tiếp nhận
  useEffect(() => {
    if (!visible) {
      return;
    }
    const controller = new AbortController();
    api.specialties(controller.signal).then((items) => {
      if (controller.signal.aborted) {
        return;
      }
      setSpecialties(items);
      setSpecialtyError('');
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) {
        setSpecialtyError(receptionError(cause));
      }
    });
    return () => controller.abort();
  }, [api, visible, specialtyRevision]);

  // Danh mục trình độ bác sĩ, chỉ cần khi khám theo yêu cầu
  useEffect(() => {
    if (!visible || !needsQualification) {
      return;
    }
    const controller = new AbortController();
    api.ranks(controller.signal).then((items) => {
      if (controller.signal.aborted) {
        return;
      }
      setRanks(items);
      setRankError('');
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) {
        setRankError(receptionError(cause));
      }
    });
    return () => controller.abort();
  }, [api, visible, needsQualification, rankRevision]);

  // Khung giờ của ngày đang chọn
  const scheduleKey = date + '/' + specialtyId + '/' + searchRankId + '/' + serviceType;
  useEffect(() => {
    if (!showSchedule || !bookingWindow || specialtyId === null) {
      return;
    }
    const controller = new AbortController();
    api.windows({ serviceType, specialtyId, rankId: searchRankId, fromDate: date, toDate: date }, controller.signal).then((windows) => {
      if (!controller.signal.aborted) {
        setSchedule({ key: scheduleKey, windows });
      }
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) {
        setSchedule({ key: scheduleKey, windows: [], error: receptionError(cause) });
      }
    });
    return () => controller.abort();
  }, [api, bookingWindow, date, revision, showSchedule, specialtyId, searchRankId, serviceType, scheduleKey]);

  useEffect(() => {
    if (!showSchedule || busy) {
      return;
    }
    const timer = window.setInterval(() => setRevision((value) => value + 1), REFRESH_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [showSchedule, busy]);

  let daySchedule: { key: string; windows: BookingSlot[]; error?: string } | undefined;
  if (schedule !== undefined && schedule.key === scheduleKey) {
    daySchedule = schedule;
  }
  let slotOptions: BookingSlotOption[] = [];
  if (daySchedule !== undefined) {
    slotOptions = buildSlotOptions(daySchedule.windows, date, today, businessClock());
  }
  // Chưa chọn khung nào thì chọn sẵn khung còn chỗ đầu tiên.
  const firstAvailable = slotOptions.find((option) => !option.disabled);
  let selectedOption = firstAvailable;
  if (windowKey !== null) {
    selectedOption = slotOptions.find((option) => option.id === windowKey);
  }
  let choice: BookingSlotOption | undefined;
  if (windowError === '' && selectedOption !== undefined && !selectedOption.disabled) {
    choice = selectedOption;
  }

  let slotsError: string | undefined;
  if (windowError !== '') {
    slotsError = windowError;
  } else if (daySchedule !== undefined) {
    slotsError = daySchedule.error;
  }
  const slotsLoading = scheduleReady && daySchedule === undefined && windowError === '';

  /** Đổi hình thức, chuyên khoa hoặc trình độ thì ngày và khung giờ đã chọn không còn đúng. */
  function resetSchedule() {
    setRequestedDate('');
    setWindowKey(null);
    setError('');
  }

  function selectMode(value: BookingMode) {
    if (value === mode) {
      return;
    }
    setMode(value);
    setQualification(null);
    resetSchedule();
  }

  function selectSpecialty(id: number) {
    if (specialtyId === id) {
      return;
    }
    setSpecialtyId(id);
    resetSchedule();
  }

  function selectQualification(value: DoctorQualification) {
    if (qualification === value) {
      return;
    }
    setQualification(value);
    resetSchedule();
  }

  function selectDate(value: string) {
    if (value === date) {
      return;
    }
    setRequestedDate(value);
    setWindowKey(null);
    setError('');
  }

  function selectSlot(key: string) {
    setWindowKey(key);
    setError('');
  }

  function retrySlots() {
    setRevision((value) => value + 1);
  }

  async function submit() {
    if (submitting.current || !choice || mode === null || specialtyId === null || !scheduleReady || reason.trim() === '') {
      return;
    }
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      const created = await api.createBooking({
        patientId: patient.id, serviceType, rankId: searchRankId,
        specialtyId, window: toBookingWindow(date, choice.id), appointReason: reason.trim(),
      });
      onBooked(patient.fullName, created.appointmentCode);
    } catch (cause) {
      // Khung giờ có thể vừa hết chỗ: bỏ dữ liệu cũ và tải lại.
      setSchedule(undefined);
      setWindowKey(null);
      setError(receptionError(cause));
      setRevision((value) => value + 1);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  let hospitalId = 0;
  const session = getStoredAuthSession();
  if (session && session.hospitalId) {
    hospitalId = session.hospitalId;
  }

  const loadRankPrices = useCallback((_hospitalId: number, signal: AbortSignal) => api.rankPrices(signal), [api]);
  const rankPrices = useRankPrices(hospitalId, loadRankPrices);

  return {
    mode, specialtyId, specialties, specialtyError, qualification, qualificationAvailable, needsQualification,
    ranks: ranks ?? [], rankPrices, rankError, hasMode, hasSpecialty, hasQualification, scheduleReady,
    today, latestDate, date, hospitalId, loadDates, slotOptions, choice, slotsError, slotsLoading,
    reason, setReason, busy, error,
    selectMode, selectSpecialty, selectQualification, selectDate, selectSlot, retrySlots,
    retrySpecialties: () => setSpecialtyRevision((value) => value + 1),
    retryRanks: () => setRankRevision((value) => value + 1),
    bookingWindowLoaded: bookingWindow !== null,
    submit,
  };
}
