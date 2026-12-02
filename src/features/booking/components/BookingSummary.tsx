import type { ReactNode } from 'react';
import { money } from '@/src/features/patient-payments/payment.types';
import { CareCostBreakdown } from '@/src/shared/components/CareCostBreakdown';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { relationshipLabels } from '../models/booking-patient';
import type { BookingSummaryData } from '../models/types/booking-view.types';

function LegacySummaryField({ label, children }: { label: string; children: ReactNode }) {
  return <div><dt className="text-slate-500">{label}</dt><dd className="mt-1 font-bold text-slate-900">{children}</dd></div>;
}

function ServiceBookingSummary({ data, embedded = false }: { data: BookingSummaryData; embedded?: boolean }) {
  const { patient, hospitalName, specialtyName, window, timeLabel, assignmentNote, doctorName, roomName, roomLocation } = data;
  return <div className={embedded ? "grid grid-cols-2 items-start gap-6 text-sm" : "grid grid-cols-1 items-start gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm sm:grid-cols-2"}>
    <dl className="grid min-w-0 gap-4 break-words">
      <LegacySummaryField label="Người khám">{patient.fullName}</LegacySummaryField>
      <LegacySummaryField label="Quan hệ">{patient.relationship}</LegacySummaryField>
      <LegacySummaryField label="Ngày sinh">{patient.dob || 'Chưa cập nhật'}</LegacySummaryField>
    </dl>
    <dl className="grid min-w-0 gap-4 break-words">
      <LegacySummaryField label="Cơ sở y tế">{hospitalName}</LegacySummaryField>
      <div><dt className="text-slate-500">Chuyên khoa</dt><dd className="mt-1 font-bold text-slate-900">{specialtyName}</dd>{assignmentNote && <dd className="mt-1 text-slate-500">{assignmentNote}</dd>}</div>
      {doctorName && <LegacySummaryField label="Bác sĩ">{doctorName}</LegacySummaryField>}
      <LegacySummaryField label={timeLabel}>{formatDisplayDate(window.appointmentDate)} · {window.startTime.slice(0, 5)}–{window.endTime.slice(0, 5)}</LegacySummaryField>
      {roomName && <LegacySummaryField label="Phòng">{roomName}</LegacySummaryField>}
      {roomLocation && <LegacySummaryField label="Vị trí phòng">{roomLocation}</LegacySummaryField>}
      {data.price != null && <div><dt className="sr-only">Chi phí khám dự kiến</dt><dd><CareCostBreakdown cost={data} estimated /></dd></div>}
    </dl>
  </div>;
}

export function BookingSummary({ data, note, embedded = false }: { data: BookingSummaryData; note?: ReactNode; embedded?: boolean }) {
  if (data.pendingSpecialty === undefined) return <ServiceBookingSummary data={data} embedded={embedded} />;
  const { patient, hospitalName, specialtyName, pendingSpecialty, window, assignmentNote, doctorName, roomName, roomLocation } = data;
  const relationship = relationshipLabels[patient.relationship] ?? patient.relationship;
  const hasPrice = data.price != null && Number.isFinite(data.price);
  const hasOriginal = data.originalPrice != null && Number.isFinite(data.originalPrice);
  const hasInsurance = data.insuranceDiscountAmount != null && Number.isFinite(data.insuranceDiscountAmount);

  const rowClass = 'grid min-w-0 grid-cols-[minmax(90px,42%)_minmax(0,1fr)] items-start gap-3';
  return <div className="space-y-5 text-sm text-slate-700">
    <div className="grid items-stretch gap-4 md:grid-cols-2">
      <section className={embedded ? "min-w-0 space-y-3" : "min-w-0 space-y-3 rounded-xl bg-slate-50 p-5"} aria-label="Thông tin lịch hẹn">
        <h2 className="text-lg font-bold text-slate-900">Thông tin lịch hẹn</h2>
        <dl className="space-y-3">
          <div className={rowClass}><dt className="text-slate-500">Cơ sở khám</dt><dd className="min-w-0 break-words text-right font-medium text-slate-900">{hospitalName}</dd></div>
          <div className={rowClass}><dt className="text-slate-500">Chuyên khoa</dt><dd className="min-w-0 break-words text-right font-medium text-slate-900">{pendingSpecialty ? 'Chưa xác định chuyên khoa' : specialtyName}</dd></div>
          <div className={rowClass}><dt className="text-slate-500">Ngày khám</dt><dd className="text-right font-medium text-slate-900">{formatDisplayDate(window.appointmentDate)}</dd></div>
          <div className={rowClass}><dt className="text-slate-500">{pendingSpecialty ? 'Check-in mong muốn' : 'Dự kiến check-in'}</dt><dd className="text-right text-xl font-semibold tabular-nums text-blue-700">{window.startTime.slice(0, 5)} – {window.endTime.slice(0, 5)}</dd></div>
          {doctorName && <div className={rowClass}><dt>Bác sĩ</dt><dd className="text-right">{doctorName}</dd></div>}
          {roomName && <div className={rowClass}><dt>Phòng khám</dt><dd className="text-right">{roomName}</dd></div>}
          {roomLocation && <div className={rowClass}><dt>Vị trí</dt><dd className="text-right">{roomLocation}</dd></div>}
        </dl>
        {assignmentNote && <p className="text-slate-600">{assignmentNote}</p>}
        <p className="text-slate-600">Khung giờ check-in là thời gian dự kiến có mặt tại bệnh viện, không phải giờ bắt đầu khám.</p>
      </section>
      <section className={embedded ? "min-w-0 space-y-3" : "min-w-0 space-y-3 rounded-xl bg-slate-50 p-5"} aria-label="Thông tin người khám">
        <h2 className="text-lg font-bold text-slate-900">Thông tin người khám</h2>
        <dl className="space-y-3">
          <div className={rowClass}><dt className="text-slate-500">Họ và tên</dt><dd className="min-w-0 break-words text-right font-semibold text-slate-900">{patient.fullName}</dd></div>
          <div className={rowClass}><dt className="text-slate-500">Ngày sinh</dt><dd className="text-right font-medium text-slate-900">{formatDisplayDate(patient.dob)}</dd></div>
          <div className={rowClass}><dt className="text-slate-500">Quan hệ</dt><dd className="text-right font-medium text-slate-900">{relationship}</dd></div>
        </dl>
      </section>
    </div>
    {hasPrice && <section aria-label="Chi phí khám dự kiến" className={embedded ? "space-y-3 border-t border-slate-200 pt-5" : "rounded-xl bg-slate-50 p-5"}>
      <h2 className="text-lg font-bold text-slate-900">Chi phí khám dự kiến</h2>
      <dl className="mt-4 grid gap-4 sm:grid-cols-3">
        {hasOriginal && <div><dt className="text-slate-500">Tiền khám trước BHYT</dt><dd className="mt-1 text-lg font-semibold text-slate-900">{money(data.originalPrice!)}</dd></div>}
        {hasInsurance && <div><dt className="text-slate-500">BHYT chi trả dự kiến{data.insuranceDiscountPercent != null ? ` (${data.insuranceDiscountPercent}%)` : ''}</dt><dd className="mt-1 text-lg font-semibold text-emerald-700">−{money(data.insuranceDiscountAmount!)}</dd></div>}
        <div><dt className="text-slate-500">Số tiền dự kiến cần trả</dt><dd className="mt-1 text-2xl font-bold text-blue-700">{money(data.price!)}</dd></div>
      </dl>
      {note && <p className="mt-4 border-t border-slate-200 pt-3 text-slate-600">{note}</p>}
    </section>}
    {!hasPrice && note && <p className="text-slate-600">{note}</p>}
  </div>;
}
