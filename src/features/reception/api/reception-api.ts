import type { CareCost } from '@/src/shared/components/CareCostBreakdown';
import type { AppointmentApiStatus, AppointmentChannel } from '@/src/shared/types/appointment';
import { authenticatedFetch } from '@/src/shared/lib/authenticated-fetch';
import { clinicalRequest, type ApiPage } from '@/src/shared/lib/clinical-api';
import { getStoredAuthSession } from '@/src/features/auth/auth-storage';
import { loadSearchPages } from '@/src/shared/lib/search-pagination';
import { publicHospitalSpecialties } from '@/src/features/public-data/public-api';
import type { BookingWindow, BookingSlot } from '@/src/features/booking/models/types/appointment-booking.types';
import type { BookingRankPrice } from '@/src/features/booking/api/service-booking-api';

export interface ReceptionPatient {
  id: number; patientCode: string; fullName: string; dob: string; gender: 'MALE' | 'FEMALE' | 'OTHER';
  maskedNationalId?: string; maskedPhone?: string; address?: string; insuranceNo?: string; email?: string | null;
}
export interface TemporaryPatientCredentials {
  accountId: number;
  username: string;
  temporaryPassword: string;
  expiresAt: string;
}

export interface ReceptionPatientCreated extends ReceptionPatient {
  createdAccount?: TemporaryPatientCredentials;
}

export interface RegisterReceptionPatient {
  patient: Record<string, unknown>;
  email: string;
  identityConfirmed: boolean;
}
export interface ReceptionSlot extends CareCost {
  timeSlotId: number; staffId: number; doctorName: string; rankName?: string; roomId: number; roomName: string;
  roomLocation?: string; specialtyId: number; specialtyName: string; serviceType: 'BHYT' | 'SERVICE';
  appointmentDate: string; startTime: string; endTime: string; price?: number | null; remainingCapacity: number; held?: boolean;
  maxPatients?: number; onlineQuota?: number; onlineBooked?: number; offlineBooked?: number; bookable?: boolean;
}
export interface ReceptionBookingRequest {
  patientId: number; serviceType: ReceptionSlot['serviceType']; specialtyId: number;
  /** Bắt buộc khi khám dịch vụ, không gửi khi khám BHYT. */
  rankId?: number | null;
  window: BookingWindow; appointReason: string;
}
export interface ReceptionRank { id: number; code: string; name: string; rankOrder: number }
export interface ReceptionWindowSearch {
  serviceType: ReceptionSlot['serviceType']; specialtyId: number; rankId?: number | null; fromDate: string; toDate: string;
}
export interface ReceptionAppointment extends CareCost {
  appointmentId: number; appointmentCode: string; status: string; patientId: number; patientName: string;
  displayStatus?: AppointmentApiStatus | null;
  maskedNationalId?: string; maskedPhone?: string; hospitalName: string; hospitalAddress?: string;
  roomName?: string; roomLocation?: string; specialtyName?: string; doctorName?: string; rankName?: string;
  serviceType?: string; appointmentDate: string; startTime: string; endTime?: string; price?: number | null;
  appointReason: string; queueNumber?: number; qrToken?: string; emailStatus?: 'QUEUED' | 'SENT';
  channel?: AppointmentChannel; specialtyId?: number; canChangeSpecialty?: boolean;
}
export interface SpecialtyTransferQuote { originalFee: number | null; targetFee: number | null; paidAmount: number; additionalAmount: number | null; refundAmount: number | null; invoiceId: number | null; paymentStatus: 'PAID' | 'UNPAID' | 'FEE_PENDING' }
/** encounterId/encounterCode are absent when the appointment was moved to a later day and is not checked in yet. */
export interface ReceptionSpecialtyChangeResult { settlement?: SpecialtyTransferQuote; appointment: ReceptionAppointment; encounterId?: number | null; encounterCode?: string | null }
export interface PendingAppointment { appointmentId: number; appointmentCode: string; patientName: string; patientCode: string; appointmentDate: string; startTime: string; endTime: string; appointReason: string }
export interface ReceptionInvoice { patientName?: string; patientCode?: string; createdAt?: string | null; id: number; invoiceCode: string; encounterId?: number | null; appointmentId?: number; appointmentCode?: string; encounterCode?: string; totalAmount: number; status: 'UNPAID' | 'PAID' | 'CANCELLED'; statusLabel: string; kind?: 'CONSULTATION_ADJUST' | 'CONSULTATION' | 'PARACLINICAL' | 'LEGACY'; kindLabel?: string }
export interface ReceptionInvoiceDetail { originalTotalAmount?: number; insuranceDiscountAmount?: number; insuranceDiscountPercent?: number; consultationPayment?: { invoiceId: number | null; invoiceCode: string | null; status: 'PAID' | 'UNPAID' | 'FEE_PENDING' }; refunds?: import('@/src/features/patient-payments/payment.types').PaymentRefund[]; lines?: {orderedServiceId?:number; name:string; amount:number; originalAmount?:number; insuranceDiscountAmount?:number; insuranceDiscountPercent?:number; cancelled?:boolean}[]; deduction?:number; invoice: ReceptionInvoice; consultationAmount: number; paraclinicalAmount: number; context?: { patientId: number; patientName: string; patientCode: string; maskedNationalId?: string; encounterCode?: string | null; appointmentCode?: string; hospitalName: string }; transactions: { id: number; amount: number; method?: 'CASH' | 'VNPAY' | 'MOMO'; methodLabel: string; statusLabel: string; status?: 'PENDING' | 'SUCCESS' | 'FAILED'; transactionRef?: string; paidDate?: string; createdAt?: string }[] }

export interface ReceptionAppointmentListItem {
  appointmentId: number; appointmentCode: string; patientId: number; patientName: string | null;
  appointmentDate: string; startTime: string; endTime: string | null;
  session: 'MORNING' | 'AFTERNOON'; status: 'PENDING_SPECIALTY' | 'BOOKED' | 'CHECKED_IN' | 'CANCELLED' | 'ABSENT' | 'COMPLETED';
  displayStatus?: AppointmentApiStatus | null;
  specialtyName: string | null; doctorName: string | null; roomName: string | null; roomLocation: string | null;
  serviceType: string | null; queueNumber: number | null; channel?: AppointmentChannel;
}
export interface ReceptionAppointmentSearch {
  appointmentDate: string; keyword?: string; status?: ReceptionAppointmentListItem['status'];
  serviceType?: 'BHYT' | 'SERVICE';
  session?: ReceptionAppointmentListItem['session']; pageable: { page: number; size: number };
}

export const receptionApi = {
  appointments: (request: ReceptionAppointmentSearch, signal?: AbortSignal) =>
    clinicalRequest<ApiPage<ReceptionAppointmentListItem>>('reception/appointments/search', request, signal),
  bookingWindow: (signal?: AbortSignal) => clinicalRequest<{ today: string; latestDate: string }>('reception/booking-window', {}, signal),
  async specialties(signal?: AbortSignal) {
    const hospitalId = getStoredAuthSession()?.hospitalId;
    if (!hospitalId) throw new Error('Không xác định được cơ sở tiếp nhận.');
    const items = await publicHospitalSpecialties(hospitalId, signal);
    return items.map(item => ({ id: item.specialtyId, name: item.name }));
  },
  patientsPage: (keyword: string, page: number, signal?: AbortSignal, size = 20) => clinicalRequest<ApiPage<ReceptionPatient>>('reception/patients/search', { keyword, pageable: { page, size } }, signal),
  patients: async (keyword: string, signal?: AbortSignal) => (await clinicalRequest<ApiPage<ReceptionPatient>>('reception/patients/search', { keyword, pageable: { page: 0, size: 20 } }, signal)).content,
  createPatient: async (input: RegisterReceptionPatient): Promise<ReceptionPatientCreated> => {
    const { patient, credentials } = await clinicalRequest<{
      patient: ReceptionPatient;
      credentials: TemporaryPatientCredentials;
    }>('patients/register', input);
    return { ...patient, createdAccount: credentials };
  },
  appointment: (reference: string, signal?: AbortSignal) => clinicalRequest<ReceptionAppointment>('reception/appointments/detail', { reference }, signal),
  /** Pass specialtyId whenever it is known: the server then loads only that specialty's rooms and doctors. */
  slots: (date: string, offline: boolean, signal?: AbortSignal, appointmentId?: number, specialtyId?: number | null) =>
    loadSearchPages(page => clinicalRequest<ApiPage<ReceptionSlot>>('reception/slots/search', { date, offline, appointmentId, specialtyId: specialtyId ?? undefined, pageable: { page, size: 100 } }, signal), signal),
  /** Khung giờ còn chỗ tại quầy, hệ thống tự phân phòng và bác sĩ khi đăng ký. */
  windows: (search: ReceptionWindowSearch, signal?: AbortSignal) =>
    loadSearchPages(page => clinicalRequest<ApiPage<BookingSlot>>('appointments/available-windows/search', { ...search, pageable: { page, size: 100 } }, signal), signal),
  ranks: (signal?: AbortSignal) =>
    loadSearchPages(page => clinicalRequest<ApiPage<ReceptionRank>>('ranks/search', { keyword: null, pageable: { page, size: 100 } }, signal), signal),
  rankPrices: (signal?: AbortSignal) =>
    clinicalRequest<BookingRankPrice[]>('reception/ranks/prices/search', {}, signal),
  assign: (appointmentId: number, specialtyId: number) => clinicalRequest<ReceptionAppointment>('reception/appointments/assign-specialty', { appointmentId, specialtyId }),
  specialtyChangePreview: (appointmentId: number, timeSlotId: number, signal?: AbortSignal) => clinicalRequest<SpecialtyTransferQuote>('reception/appointments/change-specialty/preview', { appointmentId, timeSlotId }, signal),
  changeSpecialty: (appointmentId: number, timeSlotId: number, reason: string, expectedFee?: number, expectedPaidAmount?: number) =>
    clinicalRequest<ReceptionSpecialtyChangeResult>('reception/appointments/change-specialty', { appointmentId, timeSlotId, reason, expectedFee, expectedPaidAmount }),
  checkIn: (qrToken: string) => clinicalRequest<{ encounterId: number; encounterCode: string; consultationInvoiceId?: number; consultationInvoiceCode?: string; consultationPaymentStatus?: 'PAID' | 'UNPAID' | 'FEE_PENDING' }>('encounters/check-in', { qrToken }),
  createBooking: (request: ReceptionBookingRequest) =>
    clinicalRequest<{ appointmentId: number; appointmentCode: string; qrToken: string; queueNumber?: number }>(
      'appointments/create', request),
  async pending(page: number, signal?: AbortSignal, size = 20): Promise<ApiPage<PendingAppointment>> {
    const session = getStoredAuthSession();
    if (!session) throw new Error('Vui lòng đăng nhập tài khoản lễ tân.');
    const response = await authenticatedFetch(`/api/clinic/appointments/pending-specialty?page=${page}&size=${size}`, { headers: { Authorization: `Bearer ${session.accessToken}` }, cache: 'no-store', signal });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result?.success || !Array.isArray(result.data?.content)) throw new Error(result?.message || 'Không thể tải lịch chờ.');
    return result.data;
  },
  invoices: (keyword: string, page: number, options?: { size?: number; status?: ReceptionInvoice['status']; signal?: AbortSignal }) => clinicalRequest<ApiPage<ReceptionInvoice>>('invoices/search', { keyword, status: options?.status, pageable: { page, size: options?.size ?? 20 } }, options?.signal),
  async invoice(invoiceId: number): Promise<ReceptionInvoiceDetail> {
    const [detail, context] = await Promise.all([
      clinicalRequest<ReceptionInvoiceDetail>('invoices/detail', { invoiceId }),
      clinicalRequest<NonNullable<ReceptionInvoiceDetail['context']>>('reception/invoices/context', { invoiceId }),
    ]);
    return { ...detail, context };
  },
  refund: (refundId: number, expectedAmount: number) => clinicalRequest('invoices/refund', { refundId, expectedAmount }),
  payCash: (invoiceId: number, expectedAmount?: number) => clinicalRequest<ReceptionInvoiceDetail>('invoices/pay-cash', { invoiceId, expectedAmount }),
};
