'use client';

import { useRef, useState, type FormEvent } from 'react';
import { BookingApiError, bookingApi } from '../api/booking-api';
import { serviceBookingApi } from '../api/service-booking-api';
import { toBookingSlotOption } from '../api/booking-adapters';
import { errorMessage } from '../models/booking-rules';
import type { DoctorQualification } from '../models/doctor-qualification';
import type { BookedAppointment } from '../models/types/appointment-booking.types';
import type { BookingMode } from '../types';
import { useBookingOptions } from './useBookingOptions';
import { useBookingSchedule } from './useBookingSchedule';

/** Mã lỗi của BE cho biết khung giờ vừa chọn không còn đặt được (khám BHYT). */
const slotUnavailableCodes = [
  'SLOT_FULL', 'APPOINTMENT_SLOT_UNAVAILABLE', 'APPOINTMENT_SLOT_NOT_FOUND',
  'APPOINTMENT_ROOM_UNAVAILABLE', 'APPOINTMENT_DOCTOR_UNAVAILABLE',
];

/**
 * Form đặt khám duy nhất của bệnh nhân; hình thức khám chỉ đổi nguồn dữ liệu và các mục phải chọn.
 * Ghép hai hook: useBookingOptions (các ô lựa chọn) và useBookingSchedule (ngày, khung giờ),
 * rồi thêm lý do khám, gửi form và thông báo lỗi.
 */
export function useBookingForm() {
  const options = useBookingOptions();
  const [appointment, setAppointment] = useState<BookedAppointment | null>(null);
  const schedule = useBookingSchedule({
    mode: options.mode,
    insurance: options.insurance,
    hospital: options.hospital,
    hospitalId: options.hospitalId,
    specialtyId: options.specialtyId,
    selectedSpecialty: options.selectedSpecialty,
    rankId: options.rankId,
    scheduleReady: options.scheduleReady,
    booked: appointment !== null,
  });

  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const submitting = useRef(false);
  const [error, setError] = useState('');

  const { patient, hospital, mode, insurance, rankId, selectedSpecialty } = options;
  const { slot, slots } = schedule;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !patient || !hospital || !slot || mode === null || !schedule.validDate || !schedule.slotsReady) {
      return;
    }
    const selectedId = toBookingSlotOption(slot).id;
    if (!slots.some((item) => toBookingSlotOption(item).id === selectedId)) {
      return;
    }
    const appointReason = reason.trim();
    if (appointReason === '' || appointReason.length > 500) {
      setError('Nhập lý do khám từ 1 đến 500 ký tự.');
      return;
    }
    submitting.current = true;
    setSaving(true);
    setError('');
    try {
      let created: BookedAppointment;
      if (insurance) {
        created = await bookingApi.create({
          hospitalId: hospital.id, patientId: patient.id, specialtyId: selectedSpecialty, window: slot.window, appointReason,
        });
      } else {
        if (rankId === null) {
          return;
        }
        created = await serviceBookingApi.create({
          hospitalId: hospital.id, patientId: patient.id, specialtyId: selectedSpecialty, rankId, window: slot.window, appointReason,
        });
      }
      setAppointment(created);
    } catch (caught) {
      setError(errorMessage(caught, 'Không thể tạo lịch khám. Vui lòng kiểm tra danh sách lịch trước khi thử lại.'));
      // BHYT chỉ tải lại khung giờ khi BE báo khung đó không còn đặt được; theo yêu cầu thì luôn tải lại.
      let refreshSlots = !insurance;
      if (caught instanceof BookingApiError && caught.code && slotUnavailableCodes.includes(caught.code)) {
        refreshSlots = true;
      }
      if (refreshSlots) {
        schedule.refreshSlots();
      }
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  }

  // Mỗi hàm chọn dưới đây: đổi thật thì xóa lỗi cũ, và với các mục phía trước lịch thì xóa luôn ngày + khung giờ.

  function selectPatient(id: string) {
    if (options.selectPatient(id)) {
      setError('');
    }
  }

  function selectMode(value: BookingMode) {
    if (options.selectMode(value)) {
      schedule.resetSchedule();
      setError('');
    }
  }

  function selectHospital(id: number) {
    if (options.selectHospital(id)) {
      schedule.resetSchedule();
      setError('');
    }
  }

  function selectSpecialty(id: number | 'unknown') {
    if (options.selectSpecialty(id)) {
      schedule.resetSchedule();
      setError('');
    }
  }

  function selectQualification(value: DoctorQualification) {
    if (options.selectQualification(value)) {
      schedule.resetSchedule();
      setError('');
    }
  }

  function selectDate(value: string) {
    if (schedule.selectDate(value)) {
      setError('');
    }
  }

  function selectSlot(id: string) {
    if (schedule.selectSlot(id)) {
      setError('');
    }
  }

  function retrySlots() {
    schedule.refreshSlots();
  }

  function reset() {
    setAppointment(null);
    schedule.resetSchedule();
    schedule.refreshSlots();
    setReason('');
    setError('');
  }

  return {
    ...options,
    ...schedule,
    reason, setReason, saving, error, appointment,
    submit, selectPatient, selectMode, selectHospital, selectSpecialty, selectQualification,
    selectDate, selectSlot, retrySlots, reset,
  };
}
