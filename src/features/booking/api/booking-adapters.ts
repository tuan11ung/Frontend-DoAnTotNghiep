import type { BookingSlot, BookingHospital, BookingPatientProfile } from '../models/types/appointment-booking.types';
import type { BookingSlotOption, BookingSummaryData } from '../models/types/booking-view.types';

export function toBookingSlotOption(slot: BookingSlot): BookingSlotOption {
  const { appointmentDate, session, startTime, endTime } = slot.window;
  return { ...slot.window, id: `bhyt:${appointmentDate}:${session}:${startTime}:${endTime}`, remainingCapacity: slot.remainingCapacity };
}

export function toBookingSummary(patient: BookingPatientProfile, hospital: BookingHospital,
  specialtyName: string, pendingSpecialty: boolean, slot: BookingSlot): BookingSummaryData {
  return { patient, hospitalName: hospital.name, specialtyName, pendingSpecialty, window: slot.window,
    price: slot.price, originalPrice: slot.originalPrice, insuranceDiscountAmount: slot.insuranceDiscountAmount, insuranceDiscountPercent: slot.insuranceDiscountPercent,
    timeLabel: pendingSpecialty ? 'Thời gian check-in mong muốn' : 'Thời gian dự kiến check-in',
    assignmentNote: pendingSpecialty
      ? 'Nhân viên tiếp đón sẽ xem lý do khám, hỗ trợ phân chuyên khoa và xác nhận lịch.'
      : 'Phòng khám sẽ được phân tự động khi đặt lịch thành công.' };
}
