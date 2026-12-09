import type { BookingWindow, BookingHospital, BookingPatientProfile } from './appointment-booking.types';

/** Display data shared by both booking modes; never used as a create-request payload. */
export interface BookingSlotOption extends BookingWindow {
  id: string;
  remainingCapacity?: number;
  disabled?: boolean;
  current?: boolean;
  detail?: string;
}

/** Hồ sơ người khám và danh sách cơ sở đã tải khi mở trang. */
export interface BookingInitialData {
  profiles: BookingPatientProfile[];
  hospitals: BookingHospital[];
}
