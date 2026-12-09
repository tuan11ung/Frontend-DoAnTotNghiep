import { bookingRequest } from './booking-api';
import { loadSearchPages, type SearchPage } from '@/src/shared/lib/search-pagination';
import type { BookingWindow, BookingSlot, BookedAppointment } from '../models/types/appointment-booking.types';

export interface ServiceSpecialty { specialtyId: number; name: string }
export interface ServiceRank { id: number; code: string; name: string; rankOrder: number }
export interface BookingRankPrice { rankId: number; price: number }

export interface ServiceWindowFilters {
  hospitalId: number;
  /** null = chờ phân khoa */
  specialtyId: number | null;
  rankId: number;
  fromDate: string;
  toDate: string;
}

export const serviceBookingApi = {
  async specialties(hospitalId: number, signal?: AbortSignal) {
    const items: ServiceSpecialty[] = [];
    for (let page = 0; page < 100; page++) {
      const data = await bookingRequest<{ content: ServiceSpecialty[]; last: boolean }>('hospitals/specialties/search', {
        hospitalId, pageable: { page, size: 200, sortBy: 'name', sortDirection: 'ASC' },
      }, signal);
      if (!Array.isArray(data.content) || typeof data.last !== 'boolean') throw new Error('Dữ liệu chuyên khoa không hợp lệ.');
      items.push(...data.content);
      if (data.last) return items;
    }
    throw new Error('Không thể tải đầy đủ chuyên khoa.');
  },
  /** Danh mục trình độ bác sĩ, đặt dịch vụ luôn phải chọn một trình độ. */
  ranks: (signal?: AbortSignal) =>
    loadSearchPages(page => bookingRequest<SearchPage<ServiceRank>>('ranks/search', {
      keyword: null, pageable: { page, size: 100 },
    }, signal), signal),
  rankPrices: (hospitalId: number, signal?: AbortSignal) =>
    bookingRequest<BookingRankPrice[]>('ranks/prices/search', { hospitalId }, signal),
  /** Khung giờ còn chỗ (kèm giá theo trình độ). Không có bác sĩ hay phòng. */
  windows: (filters: ServiceWindowFilters, signal?: AbortSignal) =>
    loadSearchPages(page => bookingRequest<SearchPage<BookingSlot>>('appointments/available-windows/search', {
      ...filters, serviceType: 'SERVICE', pageable: { page, size: 100 },
    }, signal), signal),
  create: (body: { hospitalId: number; patientId: number; specialtyId: number | null; rankId: number;
    window: BookingWindow; appointReason: string }) =>
    bookingRequest<BookedAppointment>('appointments/create', { ...body, serviceType: 'SERVICE' }),
};
