import { authenticatedFetch } from '@/src/shared/lib/authenticated-fetch';
import { clearStoredAuthSession, getStoredAuthSession } from '@/src/features/auth/auth-storage';
import type { CarePaymentStatus } from '@/src/shared/components/CarePaymentBadge';

interface ApiResponse<T> {
  success: boolean;
  data?: T | null;
  message?: string | null;
  strCode?: string;
}

export interface DoctorQueueRoomResponse {
  scheduleId: number;
  roomId: number;
  roomCode: string;
  roomName: string;
  roomLocation: string | null;
  workDate: string;
  session: 'MORNING' | 'AFTERNOON';
  startTime: string;
  endTime: string;
  status: 'ACTIVE' | 'DRAFT' | 'CANCELLED';
}

export interface DoctorQueuePatientResponse {
  patientId: number;
  appointmentId: number;
  workScheduleId: number;
  nextToCall: boolean;
  missedTurn: boolean;
  queuePosition: number | null;
  encounterId: number | null;
  encounterCode: string | null;
  queueNumber: number;
  patientName: string;
  birthYear: number | null;
  gender: 'MALE' | 'FEMALE' | 'OTHER' | null;
  maskedNationalId: string | null;
  appointmentTime: string;
  checkedInAt: string | null;
  appointReason: string | null;
  online: boolean;
  status: 'WAITING' | 'IN_PROGRESS' | 'ABSENT' | 'COMPLETED';
  consultationPaymentStatus?: CarePaymentStatus;
  consultationInvoiceId?: number | null;
  inRoom: boolean;
  clsQueueStatus: 'NONE' | 'WAITING_RESULTS' | 'RETURN_READY' | 'RETURNED';
  clsCompletedAt: string | null;
  returnedToRoomAt: string | null;
  callCount: number;
}

export class DoctorQueueApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'DoctorQueueApiError';
    this.status = status;
    this.code = code;
  }
}

async function doctorQueueRequest<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const authSession = getStoredAuthSession();
  if (!authSession?.roles.includes('DOCTOR')) {
    throw new DoctorQueueApiError('Vui lòng đăng nhập bằng tài khoản bác sĩ để xem hàng chờ.', 401);
  }

  const response = await authenticatedFetch(`/api/clinic/${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${authSession.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal,
  });
  const result = (await response.json().catch(() => null)) as ApiResponse<T> | null;

  if (response.status === 401 || response.status === 403) clearStoredAuthSession();
  if (!response.ok || !result?.success || result.data === undefined || result.data === null) {
    throw new DoctorQueueApiError(
      result?.message || 'Không thể xử lý yêu cầu. Vui lòng thử lại.',
      response.status,
      result?.strCode,
    );
  }
  return result.data;
}

export const doctorQueueApi = {
  getTodayWorkSchedules: (signal?: AbortSignal) => doctorQueueRequest<DoctorQueueRoomResponse[]>('work-schedules/current', {}, signal),
  getQueuedAppointments: (workScheduleId: number, signal?: AbortSignal) => doctorQueueRequest<DoctorQueuePatientResponse[]>('appointments/queue', { workScheduleId }, signal),
  call: (encounterCode: string) => doctorQueueRequest<DoctorQueuePatientResponse>('encounters/call', { encounterCode }),
  recall: (encounterCode: string) => doctorQueueRequest<{ callCount: number }>('encounters/recall', { encounterCode }),
  markAbsent: (encounterCode: string) => doctorQueueRequest<DoctorQueuePatientResponse>('encounters/absent', { encounterCode }),
  markPresent: (encounterCode: string) => doctorQueueRequest<DoctorQueuePatientResponse>('encounters/present', { encounterCode }),
  startEncounter: (encounterCode: string) => doctorQueueRequest<{ encounterId: number; patientId: number }>('encounters/start', { encounterCode }),
  resumeAfterCls: (encounterCode: string) => doctorQueueRequest<DoctorQueuePatientResponse>('encounters/resume-after-cls', { encounterCode }),
};
