export * from '@/src/shared/types/appointment';

export type AppointmentFilterTab = 'ALL' | 'UPCOMING' | 'ONGOING' | 'HISTORY' | 'ABSENT' | 'CANCELLED';

export interface CancelAppointmentInput {
  appointmentId: string;
  reason: string;
  note?: string;
}
