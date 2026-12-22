'use client';

import Link from 'next/link';
import { useRef, type ReactNode } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download } from 'lucide-react';
import { QueueNumberTile } from '@/src/shared/components/QueueNumberTile';
import { formatQueueNumber } from '@/src/shared/utils/queue-number';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { money, paymentsHref } from '@/src/features/patient-payments/payment.types';
import type { BookedAppointment } from '../models/types/appointment-booking.types';
import { BODY_SMALL, BUTTON_PRIMARY, DATA_LABEL, PAGE_TITLE } from '@/src/shared/styles/public-typography';

const genderLabels = { MALE: 'Nam', FEMALE: 'Nữ', OTHER: 'Khác' };
const groupTitleClass = "relative inline-block pb-2 text-lg font-semibold text-ink after:absolute after:bottom-0 after:left-0 after:h-[3px] after:w-16 after:rounded-full after:bg-danger/80 after:content-['']";

function orDash(value?: string | null): string {
  if (value && value.trim()) return value.trim();
  return '-';
}

/** Một cặp nhãn - giá trị trong lưới thông tin. */
function Field({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) {
  let className = 'min-w-0 space-y-0.5';
  if (wide) className = 'min-w-0 space-y-0.5 sm:col-span-2';
  return <div className={className}>
    <dt className={DATA_LABEL}>{label}</dt>
    <dd className="break-words text-base font-semibold text-ink">{children}</dd>
  </div>;
}

export function BookingSuccessStep({ appointment, specialtyName, service = false }: {
  appointment: BookedAppointment; specialtyName: string; service?: boolean;
}) {
  const pending = appointment.status === 'PENDING_SPECIALTY';
  const time = [appointment.startTime, appointment.endTime].filter(Boolean).map(t => t.slice(0, 5)).join(' – ');
  const hasQr = !pending && Boolean(appointment.qrToken);
  const qrCanvas = useRef<HTMLCanvasElement>(null);

  let serviceType = 'Khám BHYT';
  if (service) serviceType = 'Khám dịch vụ';

  let specialty = specialtyName;
  if (!specialty) {
    if (pending) specialty = 'Chờ phân chuyên khoa';
    else specialty = '-';
  }
  let room = orDash(appointment.roomName);
  if (!appointment.roomName && pending) room = 'Chờ phân phòng';
  if (appointment.roomName && appointment.roomLocation) room = `${appointment.roomName} - ${appointment.roomLocation}`;

  let doctor = orDash(appointment.doctorName);
  if (!appointment.doctorName && pending) doctor = 'Chờ phân bác sĩ';
  if (appointment.doctorName && appointment.rankName) doctor = `${appointment.rankName} ${appointment.doctorName}`;

  let timeLabel = 'Khung giờ';
  if (pending) timeLabel = 'Khung giờ mong muốn';

  let gender = '-';
  if (appointment.patientGender) gender = genderLabels[appointment.patientGender];

  let queue = 'Chưa cấp';
  if (appointment.queueNumber != null) queue = formatQueueNumber(appointment.queueNumber);

  let title = 'Đặt lịch khám thành công';
  if (pending) title = 'Đã gửi yêu cầu đặt khám';
  let pendingNote: ReactNode = null;
  if (pending) {
    pendingNote = <p role="status" className="rounded-lg bg-warning-container px-4 py-3 text-sm font-medium text-amber-800">
      Đã giữ chỗ trong khung giờ mong muốn. Lễ tân sẽ phân chuyên khoa, bác sĩ và phòng; phí khám được xác định sau khi phân công. Bạn sẽ nhận thông báo khi lịch được phân.
    </p>;
  }

  let guide: ReactNode = null;
  if (!pending) {
    let documents = 'Mang theo CCCD và thẻ BHYT.';
    if (service) documents = 'Mang theo CCCD hoặc giấy tờ tùy thân.';
    guide = <>
      <div className="border-t border-slate-200" />
      <div className="space-y-3">
        <h2 className={groupTitleClass}>Hướng dẫn khám</h2>
        <ul className="space-y-1.5 text-base leading-relaxed font-medium text-ink-muted">
          <li>Có mặt trước giờ hẹn 15 phút.</li>
          <li>{documents}</li>
          <li>Nhịn ăn 6–8 tiếng trước khi khám (chỉ uống nước lọc) nếu có dự kiến làm xét nghiệm máu hoặc siêu âm ổ bụng.</li>
        </ul>
      </div>
    </>;
  }

  let cost: ReactNode = null;
  if (!pending && appointment.price != null) {
    cost = <dl className="space-y-0.5 border-t border-slate-200 pt-4">
      <dt className={DATA_LABEL}>Chi phí khám dự kiến</dt>
      <dd className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="text-xl font-semibold text-ink tabular-nums">{money(appointment.price)}</span>
        <Link className="text-base font-semibold text-primary underline underline-offset-4" href={paymentsHref(String(appointment.patientId), { appointment: String(appointment.appointmentId) })}>Xem hóa đơn</Link>
      </dd>
    </dl>;
  }

  let qrBlock: ReactNode = <p className="text-sm text-ink-muted">Chưa có mã QR để check-in.</p>;
  if (pending) qrBlock = null;
  if (hasQr && appointment.qrToken) {
    qrBlock = <>
      <QRCodeCanvas ref={qrCanvas} role="img" aria-label="Mã QR check-in lịch hẹn" className="mx-auto" style={{ width: '100%', maxWidth: 176, height: 'auto' }} level="M" marginSize={2} size={440} value={appointment.qrToken} />
      <button type="button" onClick={downloadQr} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-navy transition-colors hover:border-tint-border hover:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy">
        <Download aria-hidden="true" className="size-4 shrink-0" />Tải mã QR
      </button>
    </>;
  }

  function downloadQr() {
    if (!qrCanvas.current) return;
    const link = document.createElement('a');
    link.href = qrCanvas.current.toDataURL('image/png');
    link.download = `QR-${appointment.appointmentCode || appointment.appointmentId}.png`;
    link.click();
  }

  return <div className="space-y-5">
    <div>
      <h1 id="booking-result-title" className={`${PAGE_TITLE} after:mt-2 after:block after:h-1 after:w-28 after:rounded-full after:bg-danger after:content-['']`}>{title}</h1>
    </div>
    {pendingNote}
    <section aria-labelledby="booking-result-title" className="relative space-y-5 overflow-hidden rounded-lg border border-slate-300 bg-white p-4 text-left text-ink shadow-sm sm:p-6">
      <div aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${pending ? 'bg-amber-500' : 'bg-emerald-600'}`} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-8">
        <div className="min-w-0 space-y-5">
          <div className="space-y-3">
            <h2 className={groupTitleClass}>Thông tin lịch hẹn</h2>
            <div className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
              <dl className="min-w-0 space-y-3.5">
                <Field label="Bệnh viện">{orDash(appointment.hospitalName)}</Field>
                <Field label="Chuyên khoa">{specialty}</Field>
                <Field label="Bác sĩ">{doctor}</Field>
                <Field label="Phòng khám">{room}</Field>
              </dl>
              <dl className="min-w-0 space-y-3.5">
                <Field label="Ngày hẹn khám"><span className="tabular-nums">{formatDisplayDate(appointment.appointmentDate)}</span></Field>
                <Field label={timeLabel}><span className="tabular-nums">{orDash(time)}</span></Field>
                <Field label="Loại dịch vụ">{serviceType}</Field>
              </dl>
              {cost && <div className="sm:col-span-2">{cost}</div>}
            </div>
          </div>
          <div className="border-t border-slate-200" />
          <div className="space-y-3">
            <h2 className={groupTitleClass}>Thông tin bệnh nhân</h2>
            <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
              <Field label="Họ và tên">{orDash(appointment.patientName)}</Field>
              <Field label="Giới tính">{gender}</Field>
              <Field label="CCCD">{orDash(appointment.patientMaskedNationalId)}</Field>
              <Field label="Điện thoại">{orDash(appointment.patientMaskedPhone)}</Field>
              <Field label="Lý do khám / triệu chứng" wide><span className="whitespace-pre-wrap leading-relaxed">{orDash(appointment.appointReason)}</span></Field>
            </dl>
          </div>
          {guide}
        </div>

        <aside aria-label="Số thứ tự và mã QR check-in" className="flex min-w-0 flex-col items-center space-y-5 text-center lg:border-l lg:border-slate-200 lg:pl-8">
          <QueueNumberTile className="w-fit min-w-36" text={queue} isNumber={appointment.queueNumber != null} />
          <div className="flex w-full flex-col items-center space-y-3">
            {hasQr && <p className={BODY_SMALL}>Mã QR check-in</p>}
            {qrBlock}
          </div>
          <div className="w-full">
            {/* <p className={BODY_SMALL}>Mã lịch hẹn</p>
            <p className="select-all break-all font-mono text-base font-semibold">{orDash(appointment.appointmentCode)}</p> */}
          </div>
        </aside>
      </div>

      <div className="flex items-center justify-end">
        <Link className={`${BUTTON_PRIMARY} w-full text-center sm:w-auto`} href="/patient/appointments">Lịch khám của tôi</Link>
      </div>
    </section>
  </div>;
}
