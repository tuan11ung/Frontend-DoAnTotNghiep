import { bookingApi } from '../api/booking-api';
import type { BookingInitialData } from '../models/types/booking-view.types';

/** Tải hồ sơ người khám và danh sách cơ sở y tế khi mở trang đặt khám. */
export async function loadBookingData(signal: AbortSignal): Promise<BookingInitialData> {
  const [profiles, hospitals] = await Promise.all([bookingApi.profiles(signal), bookingApi.hospitals(signal)]);
  return { profiles, hospitals };
}
