import { authenticatedFetch } from '@/src/shared/lib/authenticated-fetch';
import { clearStoredAuthSession, getStoredAuthSession } from '../../auth/auth-storage';
import { loadSearchPages, type SearchPage } from '@/src/shared/lib/search-pagination';
import type { BookingWindow, BookingHospitalOption, BookingSlot, BookingSpecialty, BookedAppointment, BookingHospital, BookingPatientProfile } from '../models/types/appointment-booking.types';

export class BookingApiError extends Error {
  constructor(message: string, public status: number, public code?: string) {
    super(message);
    this.name = 'BookingApiError';
  }
}

export async function bookingRequest<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const session = getStoredAuthSession();
  if (!session?.roles.includes('PATIENT')) throw new BookingApiError('Vui lòng đăng nhập bằng tài khoản bệnh nhân để đặt khám.', 401);
  const response = await authenticatedFetch(`/api/patient/booking/${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${session.accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body), signal, cache: 'no-store',
  });
  const result = await response.json().catch(() => null);
  if (response.status === 401) clearStoredAuthSession();
  if (!response.ok || !result?.success || result.data == null) {
    throw new BookingApiError(result?.message || 'Không thể xử lý yêu cầu đặt khám. Vui lòng thử lại.', response.status, result?.strCode);
  }
  return result.data as T;
}

const request = bookingRequest;

export const bookingApi = {
  profiles: (signal?: AbortSignal) => request<BookingPatientProfile[]>('profiles/list', {}, signal),
  async hospitals(signal?: AbortSignal): Promise<BookingHospital[]> {
    const items: BookingHospital[] = [];
    for (let page = 0; ; page++) {
      const data = await request<{ content: BookingHospital[]; last: boolean }>('hospitals/search', {
        keyword: null, pageable: { page, size: 200, sortBy: 'name', sortDirection: 'ASC' },
      }, signal);
      items.push(...data.content);
      if (data.last) return items;
    }
  },
  // Các cơ sở có khám BHYT cho một chuyên khoa (chatbot dùng sau khi đã gợi ý chuyên khoa).
  hospitalsBySpecialty: (specialtyId: number, signal?: AbortSignal) =>
    request<BookingHospitalOption[]>('appointments/bhyt/hospitals/search', { specialtyId }, signal),
  specialties: (hospitalId: number, signal?: AbortSignal) =>
    loadSearchPages(page => request<SearchPage<BookingSpecialty>>('appointments/bhyt/specialties/search', { hospitalId, pageable: { page, size: 100 } }, signal), signal),
  slots: (hospitalId: number, specialtyId: number | null, fromDate: string, toDate: string, signal?: AbortSignal) =>
    loadSearchPages(page => request<SearchPage<BookingSlot>>('appointments/available-windows/search', {
      hospitalId, serviceType: 'BHYT', specialtyId, fromDate, toDate, pageable: { page, size: 100 },
    }, signal), signal),
  create: (body: { hospitalId: number; patientId: number; specialtyId: number | null; window: BookingWindow; appointReason: string }) =>
    request<BookedAppointment>('appointments/create', { ...body, serviceType: 'BHYT', rankId: null }),
};
