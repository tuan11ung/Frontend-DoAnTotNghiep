'use client';

import type { PatientAppointment } from '@/src/shared/types/appointment';
import { PatientQueueDialogLive } from '../components/PatientQueueLive';

export function AppointmentQueueDialog({ appointment, onClose }: { appointment: PatientAppointment | null; onClose: () => void }) {
  if (!appointment) return null;
  if (appointment.source === 'api') return <PatientQueueDialogLive key={appointment.id} appointment={appointment} onClose={onClose} />;
  return null;
}
