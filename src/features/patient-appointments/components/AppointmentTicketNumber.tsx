import { formatQueueNumber } from '@/src/shared/utils/queue-number';
import { Ticket } from 'lucide-react';
import type { PatientAppointment } from '../models/types/appointment.types';
import type { VisitQueueRoom } from '@/src/features/appointment-tracking/types';
import { appointmentQueueKey } from '@/src/features/appointment-tracking/utils/appointment-tracking';

export function AppointmentTicketNumber({ appointment, room, queueError = false, variant = 'badge' }: { appointment: PatientAppointment; room?: VisitQueueRoom; queueError?: boolean; variant?: 'badge' | 'prominent' | 'card' | 'ticket' | 'tile' }) {
  if (appointment.status === 'CANCELLED' && (variant === 'badge' || variant === 'ticket')) return null;
  const own = !queueError && room?.key === appointmentQueueKey(appointment)
    ? room.tickets.find(ticket => ticket.appointmentId === appointment.id)
    : undefined;
  const number = own?.number ?? appointment.queueNumber;
  const label = queueError ? 'Chưa tải được số thứ tự'
    : number != null ? formatQueueNumber(number)
    : own ? formatQueueNumber(own.number)
    : appointment.status === 'BOOKED' ? 'Chưa cấp số thứ tự'
    : 'Chưa có dữ liệu số thứ tự';

  if (variant === 'tile') {
    // Ô số thứ tự bên phải mỗi lịch khám (thiết kế Stitch): có số thì in to, chưa có thì hiện chữ nhỏ.
    let tileText = 'Chưa có dữ liệu';
    if (queueError) {
      tileText = 'Chưa tải được';
    } else if (number != null) {
      tileText = label;
    } else if (['BOOKED', 'PENDING_SPECIALTY'].includes(appointment.status)) {
      tileText = 'Chưa cấp';
    }
    let tileTextClass = 'mt-0.5 text-sm font-semibold leading-6 text-primary';
    if (number != null && !queueError) {
      tileTextClass = 'mt-0.5 whitespace-nowrap text-3xl font-extrabold leading-tight text-primary tabular-nums';
    }
    return <div data-appointment-ticket={appointment.id} aria-label="Số thứ tự của bạn" className="min-w-28 shrink-0 rounded-lg border border-tint-border bg-tint px-4 py-3 text-center">
      <p className="text-xs font-semibold uppercase tracking-wider text-primary">Số thứ tự</p>
      <p aria-live="polite" aria-atomic="true" className={tileTextClass}>{tileText}</p>
    </div>;
  }

  if (variant === 'ticket') return (
    <div data-appointment-ticket={appointment.id}>
      <p className="font-semibold text-slate-700">Số thứ tự của bạn</p>
      <p aria-live="polite" aria-atomic="true" className={`mt-1 font-bold ${number != null && !queueError ? 'text-4xl leading-none text-primary tabular-nums' : 'text-sm text-slate-600'}`}>
        {label}
      </p>
    </div>
  );

  if (variant === 'card') return <div data-appointment-ticket={appointment.id} aria-label="Số thứ tự của bạn" className="min-w-0">
    <p className="text-sm text-slate-600">Số thứ tự</p>
    <p aria-live="polite" aria-atomic="true" className={`mt-1 font-bold text-primary ${number != null && !queueError ? 'whitespace-nowrap text-3xl leading-9 tracking-tight tabular-nums' : 'text-base leading-6 [overflow-wrap:anywhere]'}`}>
      {queueError ? 'Chưa tải được' : number != null ? label : ['BOOKED', 'PENDING_SPECIALTY', 'CANCELLED'].includes(appointment.status) ? 'Chưa cấp' : 'Chưa có dữ liệu'}
    </p>
  </div>;

  if (variant === 'prominent') return <div data-appointment-ticket={appointment.id} aria-label="Số thứ tự của bạn" className="flex min-w-0 flex-col justify-center border-r border-slate-200/70 pr-3 text-center sm:pr-4">
    <p className="text-[10px] font-bold leading-5 text-primary">Số thứ tự</p>
    <p aria-live="polite" aria-atomic="true" className={`mt-2 font-extrabold text-primary ${number != null ? 'whitespace-nowrap text-4xl leading-none tracking-tight tabular-nums sm:text-5xl' : 'break-words text-sm leading-6'}`}>
      {number != null ? label : queueError ? 'Chưa tải được' : ['BOOKED', 'PENDING_SPECIALTY', 'CANCELLED'].includes(appointment.status) ? 'Chưa cấp' : 'Chưa có dữ liệu'}
    </p>
  </div>;

  return <div data-appointment-ticket={appointment.id} aria-label="Số thứ tự của bạn" className="inline-flex w-fit items-center gap-2 rounded-lg border border-tint-border bg-tint px-3 py-2 text-xs text-primary-pressed">
    <Ticket aria-hidden="true" className="size-4 shrink-0" />
    <span aria-live="polite" aria-atomic="true">{number != null && !queueError ? <>Số thứ tự của bạn: <strong className="font-extrabold tabular-nums">{label}</strong></> : label}</span>
  </div>;
}
