import type { PatientAppointment } from '../models/types/appointment.types';
import type { VisitQueueRoom } from '@/src/features/appointment-tracking/types';
import { appointmentDoctorLabel, appointmentTimeRange } from '@/src/features/appointment-tracking/utils/appointment-tracking';
import { formatDisplayDate } from '@/src/shared/utils/date-format';

/** Một dòng "Nhãn: giá trị"; nhãn rộng cố định để các giá trị thẳng hàng. */
function DetailRow({ label, value, labelWidth, rowName }: { label: string; value: string; labelWidth: string; rowName: string }) {
  return <div data-schedule-row={rowName} className="flex items-baseline gap-2">
    <dt className={`${labelWidth} shrink-0 text-xs font-semibold text-ink-muted`}>{label}:</dt>
    <dd className="min-w-0 text-sm font-medium text-ink [overflow-wrap:anywhere]">{value}</dd>
  </div>;
}

export function AppointmentScheduleDetails({ appointment }: { appointment: PatientAppointment; room?: VisitQueueRoom; queueError?: boolean }) {
  const pending = appointment.status === 'PENDING_SPECIALTY';
  const doctor = appointmentDoctorLabel({ ...appointment, doctorName: appointment.doctorName?.trim() ?? '', doctorTitle: appointment.doctorTitle?.trim() ?? '' });
  let doctorLabel = doctor;
  if (pending && (!doctor || appointment.doctorName?.trim() === 'Chưa phân bác sĩ')) {
    doctorLabel = 'Đang phân công';
  } else if (!doctor) {
    doctorLabel = 'Chưa cập nhật';
  }
  const roomName = appointment.roomName?.trim();
  let roomLabel = roomName;
  if (pending && (!roomName || roomName === 'Chưa phân phòng')) {
    roomLabel = 'Đang phân công';
  } else if (!roomName) {
    roomLabel = 'Chưa cập nhật';
  }
  const roomLocation = appointment.roomLocation?.trim();
  if (roomLocation && roomLabel !== 'Đang phân công') {
    roomLabel = `${roomLabel} - ${roomLocation}`;
  }
  const specialty = appointment.specialtyName?.trim() || 'Chưa cập nhật';
  const timeRange = appointmentTimeRange({ ...appointment, timeSlot: appointment.timeSlot?.trim() || 'Chưa cập nhật', timeSlotEnd: appointment.timeSlotEnd?.trim() });
  const relationship = appointment.patientRelationship || 'Bản thân';

  return <section data-appointment-schedule aria-label="Thông tin lịch khám" className="min-w-0 flex-1">
    <div className="grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-2">
      <dl className="space-y-1.5 pt-3">
        <DetailRow rowName="patient" label="Người khám" labelWidth="w-24" value={`${appointment.patientName} (${relationship})`} />
        <DetailRow rowName="date" label="Ngày khám" labelWidth="w-24" value={formatDisplayDate(appointment.workDate)} />
        <DetailRow rowName="time" label="Khung giờ" labelWidth="w-24" value={timeRange} />
      </dl>
      <dl className="space-y-1.5 md:pt-3">
        <DetailRow rowName="room" label="Phòng khám" labelWidth="w-32" value={roomLabel} />
        <DetailRow rowName="doctor" label="Bác sĩ phụ trách" labelWidth="w-32" value={doctorLabel} />
        <DetailRow rowName="specialty" label="Chuyên khoa" labelWidth="w-32" value={specialty} />
      </dl>
    </div>
    {pending && <p role="status" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">Cơ sở đang phân chuyên khoa. Thông tin bác sĩ và phòng khám sẽ được cập nhật khi có phân công; số thứ tự hiển thị khi được cấp.</p>}
  </section>;
}
