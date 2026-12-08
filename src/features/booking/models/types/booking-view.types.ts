import type { CareCost } from '@/src/shared/components/CareCostBreakdown';
import type { BookingWindow, BookingHospital, BookingPatientProfile } from './appointment-booking.types';

/** Display data shared by both booking modes; never used as a create-request payload. */
export interface BookingSlotOption extends BookingWindow {
  id: string;
  remainingCapacity?: number;
  disabled?: boolean;
  current?: boolean;
  detail?: string;
}

export interface BookingSummaryData extends CareCost {
  patient: BookingPatientProfile;
  hospitalName: string;
  specialtyName: string;
  pendingSpecialty?: boolean;
  window: BookingWindow;
  timeLabel: string;
  assignmentNote?: string;
  doctorName?: string;
  roomName?: string;
  roomLocation?: string;
  price?: number | null;
}

/** Hồ sơ người khám và danh sách cơ sở đã tải khi mở trang. */
export interface BookingInitialData {
  profiles: BookingPatientProfile[];
  hospitals: BookingHospital[];
}

/**
 * Lựa chọn giữ lại khi đổi hình thức khám (BHYT và theo yêu cầu là hai luồng riêng).
 * Chỉ giữ người khám, cơ sở và chuyên khoa. Ngày, khung giờ, trình độ bác sĩ và lý do khám
 * được nhập lại từ đầu vì lịch và giá của hai hình thức khác nhau.
 */
export interface BookingModeHandoff {
  patientId?: number;
  hospitalId?: number | null;
  specialtyId?: number | 'unknown' | null;
  /** Dữ liệu đã tải, để luồng kia hiện form ngay mà không phải tải lại. */
  data?: BookingInitialData;
}
