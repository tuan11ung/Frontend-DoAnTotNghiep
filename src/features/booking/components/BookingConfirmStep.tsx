'use client';

import type { FormEvent, ReactNode } from 'react';
import type { BookingSummaryData } from '../models/types/booking-view.types';
import { BookingSummary } from './BookingSummary';
import { bookingBackClass, bookingButtonClass } from './booking-styles';
import { ClipboardCheck } from 'lucide-react';
import { BookingStepActions, BookingStepHeader } from './BookingStepHeader';

interface BookingConfirmStepProps {
  embedded?: boolean;
  title: string;
  summary: BookingSummaryData;
  summaryContent?: ReactNode;
  reason: string;
  saving: boolean;
  error?: string;
  note?: ReactNode;
  submitLabel: string;
  savingLabel?: string;
  onReason: (value: string) => void;
  onBack?: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function BookingConfirmStep({ embedded = false, title, summary, summaryContent, reason, saving, error, note, submitLabel,
  savingLabel = 'Đang gửi...', onReason, onBack, onSubmit }: BookingConfirmStepProps) {
  const isBhyt = summary.pendingSpecialty !== undefined;
  const framedBhyt = isBhyt && !embedded;
  return <form className={embedded ? "flex flex-1 flex-col gap-6" :`rounded-2xl border border-slate-200 bg-white shadow-sm ${framedBhyt ? 'space-y-5 overflow-hidden pb-5' : 'space-y-6 p-5 sm:p-7'}`} onSubmit={onSubmit}>
    <header className={framedBhyt ? 'bg-blue-50 px-5 py-5 text-center sm:px-7' : ''}>
      {embedded ? <BookingStepHeader icon={<ClipboardCheck aria-hidden="true" />} title={title} description="Kiểm tra ngày khám và khung giờ trước khi đăng ký." /> :<h1 className={framedBhyt ? 'text-2xl font-bold text-slate-900 sm:text-3xl' : 'text-xl font-bold text-slate-900 sm:text-2xl'}>{title}</h1>}
      {isBhyt && !embedded && <p className="mt-1 text-sm text-slate-600">Vui lòng kiểm tra thông tin trước khi tiếp tục đặt lịch.</p>}
    </header>
    <div className={framedBhyt ? 'px-5 sm:px-7' : ''}>{summaryContent ?? <BookingSummary embedded={embedded} data={summary} note={isBhyt ? note : undefined} />}</div>
    <div className={framedBhyt ? 'px-5 sm:px-7' : ''}>
      <label htmlFor="booking-reason" className="block text-sm font-semibold text-slate-900">Lý do khám / triệu chứng <span className="text-rose-600">*</span></label>
      {isBhyt && !embedded && <p id="booking-reason-help" className="mt-1 text-sm text-slate-500">{summary.pendingSpecialty
        ? 'Mô tả triệu chứng và thời gian xuất hiện để nhân viên tiếp đón hỗ trợ phân chuyên khoa.'
        : 'Mô tả triệu chứng, thời gian xuất hiện hoặc vấn đề sức khỏe bạn cần thăm khám.'}</p>}
      <textarea id="booking-reason" aria-describedby={isBhyt ? 'booking-reason-help booking-reason-count' : 'booking-reason-count'}
        className="mt-2 min-h-28 w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
        disabled={saving} maxLength={500} onChange={event => onReason(event.target.value)} placeholder={embedded ? 'Nhập các triệu chứng của bệnh nhân' : isBhyt ? 'Ví dụ: Đau bụng âm ỉ trong 2 ngày gần đây...' : 'Nhập triệu chứng hoặc lý do cần khám'} required rows={4} value={reason} />
      <p id="booking-reason-count" className="mt-1 text-right text-xs text-slate-500">{reason.length}/500</p>
    </div>
    {!isBhyt && note && <p className="text-sm text-slate-500">{note}</p>}
    {error && <p role="alert" className={`rounded-lg bg-rose-50 p-3 text-sm text-rose-700 ${framedBhyt ? 'mx-5 sm:mx-7' : ''}`}>{error}</p>}
    {embedded
      ? <BookingStepActions onBack={onBack} backDisabled={saving}>
          <div className="flex items-center gap-3">
            {isBhyt && !reason.trim() && !saving && <p className="text-sm text-slate-500">Vui lòng nhập lý do khám để tiếp tục.</p>}
            <button type="submit" className={bookingButtonClass} disabled={saving || !reason.trim()}>{saving ? savingLabel : submitLabel}</button>
          </div>
        </BookingStepActions>
      : <div className={`flex min-h-11 items-center gap-3 ${framedBhyt ? 'mx-5 flex-col border-t border-slate-200 pt-5 sm:mx-7 sm:flex-row sm:items-center' : ''} ${onBack ? 'justify-between' : 'justify-end'}`}>
          {isBhyt && !reason.trim() && !saving && <p className="text-sm text-slate-500 sm:mr-auto">Vui lòng nhập lý do khám để tiếp tục.</p>}
          {onBack && <button type="button" className={bookingBackClass} disabled={saving} onClick={onBack}>Quay lại</button>}
          <button type="submit" className={`${bookingButtonClass} ${framedBhyt ? 'w-full sm:w-auto' : ''}`} disabled={saving || !reason.trim()}>{saving ? savingLabel : submitLabel}</button></div>}
  </form>;
}
