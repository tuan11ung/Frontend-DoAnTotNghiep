import { appointmentStatusConfig, normalizeAppointmentStatus, type AppointmentApiStatus, type AppointmentStatus } from '@/src/shared/types/appointment';
import { StatusBadge, type StatusBadgeTone } from './StatusBadge';

const statusTones: Record<AppointmentStatus, StatusBadgeTone> = {
  PENDING_SPECIALTY: 'warning',
  BOOKED: 'info',
  CHECKED_IN: 'checkedIn',
  IN_PROGRESS: 'warning',
  COMPLETED: 'success',
  CANCELLED: 'danger',
  NO_SHOW: 'neutral',
};

export function appointmentBadgeTone(status: string, displayStatus?: AppointmentApiStatus | null): StatusBadgeTone {
  const key = (displayStatus && normalizeAppointmentStatus(displayStatus)) || normalizeAppointmentStatus(status);
  return key ? statusTones[key] : 'neutral';
}

export function AppointmentStatusBadge({ status, displayStatus }: {
  status: string;
  displayStatus?: AppointmentApiStatus | null;
  soft?: boolean;
}) {
  const config = appointmentStatusConfig(status, displayStatus);
  return <StatusBadge tone={appointmentBadgeTone(status, displayStatus)} wrap>{config.label}</StatusBadge>;
}
