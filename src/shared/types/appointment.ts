export type AppointmentChannel = 'ONLINE' | 'OFFLINE';

export const APPOINTMENT_CHANNEL_LABELS: Record<AppointmentChannel, string> = {
  OFFLINE: 'Trực tiếp',
  ONLINE: 'Online',
};

export function appointmentChannelLabel(channel?: string | null): string {
  const key = channel?.trim().toUpperCase();
  return key && Object.hasOwn(APPOINTMENT_CHANNEL_LABELS, key)
    ? APPOINTMENT_CHANNEL_LABELS[key as AppointmentChannel]
    : '-';
}

export type AppointmentStatus =
  | 'PENDING_SPECIALTY'
  | 'BOOKED'
  | 'CHECKED_IN'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW';

export type AppointmentApiStatus = Exclude<AppointmentStatus, 'NO_SHOW'> | 'ABSENT';

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, { label: string }> = {
  PENDING_SPECIALTY: {
    label: 'Chờ phân chuyên khoa',
  },
  BOOKED: {
    label: 'Đã đặt lịch',
  },
  CHECKED_IN: {
    label: 'Đã check-in',
  },
  IN_PROGRESS: {
    label: 'Đang khám',
  },
  COMPLETED: {
    label: 'Hoàn thành',
  },
  CANCELLED: {
    label: 'Đã hủy',
  },
  NO_SHOW: {
    label: 'Vắng mặt',
  },
};

export function normalizeAppointmentStatus(status: string): AppointmentStatus | undefined {
  const key = status === 'ABSENT' ? 'NO_SHOW' : status;
  return Object.hasOwn(APPOINTMENT_STATUS_LABELS, key) ? key as AppointmentStatus : undefined;
}

export function appointmentStatusConfig(status: string, displayStatus?: AppointmentApiStatus | null) {
  const key = (displayStatus && normalizeAppointmentStatus(displayStatus)) || normalizeAppointmentStatus(status);
  if (key) return APPOINTMENT_STATUS_LABELS[key];
  return {
    label: status,
  };
}

export interface PatientAppointment {
  id: string;
  code: string;
  targetType: 'SELF' | 'FAMILY';
  patientName: string;
  patientId: string;
  patientRelationship?: string;
  patientDob: string;
  patientGender: 'MALE' | 'FEMALE' | 'OTHER';
  patientNationalId: string;
  patientPhone: string;
  patientBhyt?: string;
  hospitalId: string;
  hospitalName: string;
  hospitalAddress: string;
  hospitalHotline: string;
  departmentName: string;
  roomName: string;
  roomLocation?: string | null;
  doctorName: string;
  doctorTitle: string;
  doctorAvatar?: string;
  bookingMode: 'bhyt' | 'demand' | 'unknown';
  source?: 'api';
  queueNumber?: number | null;
  specialtyName: string;
  specialtyId?: string;
  workDate: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  timeSlotEnd?: string; // HH:mm; supplied by the booked slot when available
  session: 'morning' | 'afternoon';
  symptoms: string;
  price: number;
  priceFormatted: string;
  status: AppointmentStatus;
  qrCodeData: string;
  roomInfo?: { building: string; floor: string; number: string };
  cancellationPolicy?: { summary: string; cutoffMinutes?: number; refundNote: string; isDemo?: boolean };
  cancelReason?: string;
  cancelledAt?: string;
  refundAmount?: number;
  isRefunded?: boolean;
  createdAt: string;
}
