import { bookingRequest } from './booking-api';
import { loadSearchPages, type SearchPage } from '@/src/shared/lib/search-pagination';
import type { BookedAppointment } from '../models/types/bhyt.types';

export interface ServiceSlot {
  session: 'MORNING' | 'AFTERNOON';
  hospitalId: number; staffId: number; doctorName: string; rankName?: string; rankId?: number;
  roomId: number; roomName: string; roomLocation?: string; timeSlotId: number;
  appointmentDate: string; startTime: string; endTime: string; price: number;
  remainingCapacity: number; specialtyId: number; serviceType: 'SERVICE' | 'BHYT';
}
export interface ServiceSpecialty { specialtyId: number; name: string }

interface ServiceAvailabilityFilters {
  hospitalId: number;
  fromDate: string;
  toDate: string;
  specialtyId?: number;
  staffId?: number;
}

interface ServiceAvailableDate {
  appointmentDate: string;
  rankName?: string;
  rankId?: number;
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
  dates: (filters: ServiceAvailabilityFilters, signal?: AbortSignal) =>
    bookingRequest<ServiceAvailableDate[]>('appointments/available-dates/search', { ...filters, serviceType: 'SERVICE' }, signal),
  slots: (filters: ServiceAvailabilityFilters, signal?: AbortSignal) =>
    loadSearchPages(page => bookingRequest<SearchPage<ServiceSlot>>('appointments/available-slots/search', {
      ...filters, serviceType: 'SERVICE', pageable: { page, size: 100 },
    }, signal), signal),
  create: (hospitalId: number, patientId: number, timeSlotId: number, appointReason: string,
    pendingSpecialty: boolean, requestedRankId?: number) =>
    bookingRequest<BookedAppointment>('appointments/create', {
      hospitalId, patientId, timeSlotId, appointReason, serviceType: 'SERVICE', pendingSpecialty, requestedRankId,
    }),
};
