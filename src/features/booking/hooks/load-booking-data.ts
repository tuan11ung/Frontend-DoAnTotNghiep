import { bookingApi } from '../api/booking-api';
import type { BookingInitialData } from '../models/types/booking-view.types';

/** Đã có dữ liệu từ luồng kia thì dùng lại, chưa có mới gọi API. */
export async function loadBookingData(cached: BookingInitialData | undefined, signal: AbortSignal): Promise<BookingInitialData> {
  if (cached) {
    return cached;
  }
  const [profiles, hospitals] = await Promise.all([bookingApi.profiles(signal), bookingApi.hospitals(signal)]);
  return { profiles, hospitals };
}

/** Id cơ sở trên URL nếu có trong danh sách, không thì null. */
export function findRequestedHospitalId(data: BookingInitialData | undefined, requested: string | null): number | null {
  if (!data) {
    return null;
  }
  for (const hospital of data.hospitals) {
    if (String(hospital.id) === requested) {
      return hospital.id;
    }
  }
  return null;
}
