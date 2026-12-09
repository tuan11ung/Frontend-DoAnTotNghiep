'use client';

import { useCallback, useEffect, useState } from 'react';
import { bookingApi } from '../api/booking-api';
import { serviceBookingApi } from '../api/service-booking-api';
import { toBookingSlotOption } from '../api/booking-adapters';
import { errorMessage, hasFreeCapacity } from '../models/booking-rules';
import type { BookingHospital, BookingSlot } from '../models/types/appointment-booking.types';
import type { BookingMode } from '../types';
import { bookingLastDate, bookingToday } from '../utils/booking-dates';

/** Khung giờ đã tải, kèm khóa mô tả lựa chọn lúc tải để biết dữ liệu còn đúng hay đã cũ. */
interface LoadedSlots {
  key: string;
  slots: BookingSlot[];
  error?: string;
}

/** Các lựa chọn phía trước mà ngày và khung giờ phụ thuộc vào. */
interface ScheduleInputs {
  mode: BookingMode | null;
  insurance: boolean;
  hospital: BookingHospital | undefined;
  hospitalId: number | null;
  specialtyId: number | 'unknown' | null;
  /** Id chuyên khoa gửi lên BE; null khi chọn "Không rõ". */
  selectedSpecialty: number | null;
  rankId: number | null;
  /** Đã chọn đủ hình thức, cơ sở, chuyên khoa, trình độ. */
  scheduleReady: boolean;
  /** Đã đặt xong thì không cần tải khung giờ nữa. */
  booked: boolean;
}

/** Ngày khám, danh sách khung giờ của ngày đó và khung giờ đang chọn. */
export function useBookingSchedule(inputs: ScheduleInputs) {
  const { mode, insurance, hospital, hospitalId, specialtyId, selectedSpecialty, rankId, scheduleReady, booked } = inputs;

  const [date, setDate] = useState('');
  const [availability, setAvailability] = useState<LoadedSlots | null>(null);
  const [slot, setSlot] = useState<BookingSlot | null>(null);
  const [slotRevision, setSlotRevision] = useState(0);

  const today = bookingToday();
  let lastDate = today;
  if (hospital) {
    lastDate = bookingLastDate(today, hospital.bookingWeeksAhead);
  }
  const validDate = date !== '' && date >= today && date <= lastDate;

  const slotKey = [mode, hospitalId, specialtyId, rankId, date, slotRevision].join('/');
  const canLoadSlots = scheduleReady && validDate;
  let slots: BookingSlot[] = [];
  let slotsLoadError: string | undefined;
  let slotsLoaded = false;
  if (availability && availability.key === slotKey) {
    slots = availability.slots;
    slotsLoadError = availability.error;
    slotsLoaded = true;
  }
  const slotsLoading = canLoadSlots && !slotsLoaded;
  const slotsReady = canLoadSlots && slotsLoaded && slotsLoadError === undefined;

  /** Các khung giờ trong khoảng ngày; BHYT và theo yêu cầu gọi hai API khác nhau. */
  const loadWindows = useCallback(async (fromDate: string, toDate: string, signal: AbortSignal): Promise<BookingSlot[]> => {
    if (hospitalId === null) {
      return [];
    }
    if (insurance) {
      return bookingApi.slots(hospitalId, selectedSpecialty, fromDate, toDate, signal);
    }
    if (rankId === null) {
      return [];
    }
    const items = await serviceBookingApi.windows({ hospitalId, specialtyId: selectedSpecialty, rankId, fromDate, toDate }, signal);
    if (!Array.isArray(items)) {
      throw new Error('Dữ liệu khung giờ không hợp lệ.');
    }
    return items.filter(hasFreeCapacity);
  }, [hospitalId, insurance, selectedSpecialty, rankId]);

  /** Các ngày còn khung giờ, dùng cho lịch chọn ngày. */
  const loadDates = useCallback(async (fromDate: string, toDate: string, signal: AbortSignal): Promise<string[]> => {
    const items = await loadWindows(fromDate, toDate, signal);
    const dates = new Set<string>();
    for (const item of items) {
      dates.add(item.window.appointmentDate);
    }
    return Array.from(dates);
  }, [loadWindows]);

  // Tải khung giờ của ngày đang chọn.
  useEffect(() => {
    if (!canLoadSlots || booked) {
      return;
    }
    const controller = new AbortController();
    loadWindows(date, date, controller.signal).then((items) => {
      if (!controller.signal.aborted) {
        setAvailability({ key: slotKey, slots: items });
      }
    }).catch((caught: unknown) => {
      if (!controller.signal.aborted) {
        setAvailability({ key: slotKey, slots: [], error: errorMessage(caught, 'Không thể tải khung giờ.') });
      }
    });
    return () => controller.abort();
  }, [canLoadSlots, booked, loadWindows, date, slotKey]);

  /** Đổi hình thức, cơ sở, chuyên khoa hoặc trình độ thì ngày và khung giờ đã chọn không còn đúng. */
  function resetSchedule() {
    setSlot(null);
    setDate('');
  }

  /** Tải lại khung giờ và bỏ khung đang chọn (vd khung vừa hết chỗ). */
  function refreshSlots() {
    setSlot(null);
    setSlotRevision((value) => value + 1);
  }

  function selectDate(value: string): boolean {
    if (value === date) {
      return false;
    }
    setDate(value);
    setSlot(null);
    return true;
  }

  function selectSlot(id: string): boolean {
    const selected = slots.find((item) => toBookingSlotOption(item).id === id);
    if (!selected) {
      return false;
    }
    if (slot !== null && toBookingSlotOption(slot).id === id) {
      return false;
    }
    setSlot(selected);
    return true;
  }

  return {
    today, lastDate, date, validDate, slotRevision, slots, slot, slotsLoadError, slotsLoading, slotsReady,
    loadDates, resetSchedule, refreshSlots, selectDate, selectSlot,
  };
}
