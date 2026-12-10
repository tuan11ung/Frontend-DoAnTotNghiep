'use client';

import { formatDisplayDate } from '@/src/shared/utils/date-format';

import React from 'react';
import { useRouter } from 'next/navigation';
import { paymentsHref } from '@/src/features/patient-payments/payment.types';
import type { VisitQueueRoom } from '@/src/features/appointment-tracking/types';
import { appointmentStatusDisplay, canCancelAppointment, isAppointmentExpired } from '@/src/features/appointment-tracking/utils/appointment-tracking';
import { RowActionMenu, type RowAction } from '@/src/shared/components/RowActionMenu';
import { AppointmentQueueSummary } from './AppointmentQueueSummary';
import { AppointmentRoomLoad } from './AppointmentRoomLoad';
import { AppointmentScheduleDetails } from './AppointmentScheduleDetails';
import { AppointmentTicketNumber } from './AppointmentTicketNumber';
import { Building2, AlertCircle } from 'lucide-react';
import { PatientAppointment } from '../models/types/appointment.types';

interface AppointmentCardProps {
  appointment: PatientAppointment;
  onOpenQr: (appointment: PatientAppointment) => void;
  onOpenCancel: (appointment: PatientAppointment) => void;
  onOpenQueue: (appointment: PatientAppointment) => void;
  queueRoom?: VisitQueueRoom;
  queueError?: boolean;
}

/** Màu chip trạng thái theo thiết kế: xanh lá (đã check-in, hoàn tất), tint (đã đặt), đỏ (hủy, vắng). */
function statusChipClass(appointment: PatientAppointment, expired: boolean): string {
  const base = 'inline-flex max-w-full items-center rounded-lg px-2.5 py-0.5 text-xs font-semibold leading-5';
  if (expired) {
    return `${base} bg-rose-50 text-rose-700`;
  }
  if (appointment.status === 'CHECKED_IN' || appointment.status === 'IN_PROGRESS' || appointment.status === 'COMPLETED') {
    return `${base} bg-emerald-50 text-emerald-700`;
  }
  if (appointment.status === 'CANCELLED' || appointment.status === 'NO_SHOW') {
    return `${base} bg-rose-50 text-rose-700`;
  }
  if (appointment.status === 'PENDING_SPECIALTY') {
    return `${base} bg-amber-50 text-amber-800`;
  }
  return `${base} border border-tint-border bg-tint text-primary`;
}

export function AppointmentCard({
  appointment,
  onOpenQr,
  onOpenCancel,
  onOpenQueue,
  queueRoom,
  queueError,
}: AppointmentCardProps) {
  const router = useRouter();
  const isExpired = isAppointmentExpired(appointment);
  const statusConfig = appointmentStatusDisplay(appointment);

  const isBooked = ['BOOKED', 'PENDING_SPECIALTY'].includes(appointment.status);
  const canCancel = isBooked && canCancelAppointment(appointment);
  const isCheckedIn = appointment.status === 'CHECKED_IN' || appointment.status === 'IN_PROGRESS';
  const canViewInvoice = appointment.source === 'api' && (appointment.status === 'BOOKED' || isCheckedIn) && !isExpired;
  const isCompleted = appointment.status === 'COMPLETED';
  const isCancelled = appointment.status === 'CANCELLED';
  const canViewQueue = !isExpired && (isCheckedIn || (appointment.source === 'api' && ['BOOKED', 'NO_SHOW'].includes(appointment.status)));
  // Lịch đã khám hoặc đã hủy không còn số thứ tự để theo dõi.
  // Lịch vắng mặt không còn số thứ tự để theo dõi.
  const isAbsent = appointment.status === 'NO_SHOW' || (isExpired && appointment.status === 'BOOKED');
  const showTicket = !isCompleted && !isCancelled && !isAbsent;

  // Mỗi thao tác trả focus về nút "..." trước khi mở hộp thoại, giống cách cũ của trang này.
  const actions: RowAction[] = [];
  if (isCompleted) {
    actions.push({
      label: 'Xem chi tiết & kết quả',
      onSelect: () => router.push(`/patient/results?profile=${appointment.targetType === 'SELF' ? 'self' : encodeURIComponent(appointment.patientId)}`),
    });
    actions.push({ label: 'Đặt tái khám', onSelect: () => router.push('/booking') });
  } else {
    if (canViewQueue) {
      actions.push({ label: 'Xem hàng chờ', onSelect: trigger => { trigger.focus(); onOpenQueue(appointment); } });
    }
    actions.push({ label: 'Xem chi tiết', onSelect: trigger => { trigger.focus(); onOpenQr(appointment); } });
    if (canViewInvoice) {
      actions.push({ label: 'Xem hóa đơn', onSelect: () => router.push(paymentsHref(appointment.patientId, { appointment: appointment.id })) });
    }
    if (canCancel) {
      actions.push({ label: 'Hủy lịch', danger: true, onSelect: trigger => { trigger.focus(); onOpenCancel(appointment); } });
    }
    if (isCancelled) {
      actions.push({ label: 'Đặt lịch mới', onSelect: () => router.push('/booking') });
    }
  }

  const hospitalName = appointment.hospitalName?.trim() || 'Chưa cập nhật tên cơ sở';
  const hospitalAddress = appointment.hospitalAddress?.trim() || 'Chưa cập nhật địa chỉ';

  return (
    <article data-appointment-id={appointment.id} className="min-w-0 space-y-1.5 py-6 [overflow-wrap:anywhere] first:pt-2 last:pb-2">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg border border-tint-border bg-tint text-primary">
          <Building2 aria-hidden="true" className="size-5" />
        </div>
        <div className="min-w-0 w-fit max-w-full">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <h2 className="text-lg font-bold leading-7 text-ink">{hospitalName}</h2>
            <span role="status" className={statusChipClass(appointment, isExpired)}>{statusConfig.label}</span>
          </div>
          <p className="mt-0.5 text-sm leading-5 text-ink-muted">{hospitalAddress}</p>
          {/* Gạch đỏ ngắn dưới tên và địa chỉ, dài hơn khối chữ một chút. */}
          <div aria-hidden="true" className="mt-1 h-px w-[calc(100%+0.75rem)] rounded-full bg-danger" />
        </div>
      </div>

      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <AppointmentScheduleDetails appointment={appointment} room={queueRoom} queueError={queueError} />
        <div className="flex shrink-0 items-center justify-between gap-6 md:justify-end">
          {showTicket && <AppointmentTicketNumber appointment={appointment} room={queueRoom} queueError={queueError} variant="tile" />}
          {actions.length > 0 && <RowActionMenu ariaLabel={`Thao tác lịch khám của ${appointment.patientName} tại ${hospitalName}`} actions={actions} menuWidthClass="w-52" />}
        </div>
      </div>

      <AppointmentRoomLoad appointment={appointment} room={queueRoom} queueError={queueError} />

      {isCheckedIn && <AppointmentQueueSummary appointment={appointment} room={queueRoom} />}

      {isCancelled && appointment.cancelReason && (
        <div className="space-y-1 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
          <div className="flex items-center gap-1.5 font-bold text-rose-700">
            <AlertCircle className="size-4" aria-hidden="true" />
            <span>Đã hủy vào {appointment.cancelledAt ? formatDisplayDate(appointment.cancelledAt) : ''}</span>
          </div>
          <p className="leading-6 text-rose-700"><strong>Lý do:</strong> {appointment.cancelReason}</p>
          {appointment.isRefunded && (
            <p className="font-bold text-emerald-700">✓ Đã hoàn {appointment.priceFormatted} về tài khoản thanh toán.</p>
          )}
        </div>
      )}
    </article>
  );
}
