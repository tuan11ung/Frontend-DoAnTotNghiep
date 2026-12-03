'use client';

import type { ReactNode } from 'react';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import type { BookingSlotOption } from '../models/types/booking-view.types';
import { bookingBackClass, bookingButtonClass } from './booking-styles';
import { CalendarDays } from 'lucide-react';
import { BookingSectionHeading } from './BookingSectionHeading';
import { BookingStepActions, BookingStepHeader } from './BookingStepHeader';

interface BookingScheduleStepProps {
  embedded?: boolean;
  title: string;
  description: ReactNode;
  calendar: ReactNode;
  calendarNote?: ReactNode;
  minDate: string;
  maxDate: string;
  date: string;
  slots: BookingSlotOption[];
  capacityMode?: 'online' | 'offline';
  compactSlots?: boolean;
  selectedSlotId: string | null;
  loading: boolean;
  error?: string;
  bookingError?: string;
  emptyMessage?: string;
  continueDisabled?: boolean;
  onRetry?: () => void;
  onSlot: (id: string) => void;
  onBack?: () => void;
  onContinue: () => void;
  /** Giữ lịch chọn ngày cố định, chỉ cuộn danh sách khung giờ. */
  slotsScrollable?: boolean;
}

export function BookingScheduleStep({ embedded = false, title, description, calendar, calendarNote, minDate, maxDate, date,
  slots, capacityMode = 'online', compactSlots = false, selectedSlotId, loading, error, bookingError, emptyMessage, continueDisabled, onRetry,
  onSlot, onBack, onContinue, slotsScrollable = false }: BookingScheduleStepProps) {
  return <section className={embedded ? "flex flex-1 flex-col gap-6" : "space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"}>
    {embedded
      ? <BookingStepHeader icon={<CalendarDays aria-hidden="true" />} title={title} description={description} />
      : <div className="min-h-[4.5rem]"><BookingSectionHeading icon={<CalendarDays aria-hidden="true" />}>{title}</BookingSectionHeading><div className="mt-2 min-h-5 text-sm text-slate-500">{description}</div></div>}
    {bookingError && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{bookingError}</p>}
    {calendar}
    <p className="text-xs text-slate-500">Có thể đặt từ {formatDisplayDate(minDate)} đến {formatDisplayDate(maxDate)}.</p>
    {calendarNote && <p className="text-sm text-slate-500">{calendarNote}</p>}
    <div className={slotsScrollable ? 'max-h-[28rem] min-h-0 space-y-6 overflow-y-auto overscroll-contain px-1 py-1' : 'space-y-6'}>
    {loading && <p role="status" className="text-sm text-slate-500">Đang tải khung giờ...</p>}
    {error && <p role="alert" className="text-sm text-rose-700">{error}{onRetry && <> <button type="button" className="font-bold" onClick={onRetry}>Thử lại</button></>}</p>}
    {date && !loading && !error && !slots.length && <p role="status" className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">{emptyMessage ?? 'Ngày này chưa có khung giờ có thể đặt. Vui lòng chọn ngày khác.'}</p>}
    {!loading && !error && (['MORNING', 'AFTERNOON'] as const).map(session => {
      const items = slots.filter(slot => slot.session === session);
      if (!items.length) return null;
      return <div key={session}>
        <h3 className="mb-3 text-base font-bold text-slate-700">{session === 'MORNING' ? 'Buổi sáng' : 'Buổi chiều'}</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{items.map(slot => <button key={slot.id} type="button"
          data-booking-slot aria-pressed={slot.id === selectedSlotId} disabled={slot.disabled} onClick={() => onSlot(slot.id)}
          className={`rounded-xl border p-3 text-left text-sm disabled:cursor-not-allowed disabled:opacity-50 ${slot.id === selectedSlotId ? 'border-blue-600 bg-blue-50 text-blue-800 ring-1 ring-blue-600' : 'border-slate-200 enabled:hover:border-blue-400'}`}>
          <span className="block font-bold">{slot.startTime.slice(0, 5)}–{slot.endTime.slice(0, 5)}</span>
          {slot.remainingCapacity != null && <span className="mt-1 block text-xs text-slate-500">
            Còn {slot.remainingCapacity} chỗ{capacityMode === 'online' ? ' online' : ''}
          </span>}
          {!compactSlots && slot.current && <span className="mt-1 block text-xs font-semibold text-blue-700">Đang diễn ra</span>}
          {!compactSlots && slot.disabled && Boolean(slot.remainingCapacity) && <span className="mt-1 block text-xs text-slate-600">Tạm ngừng tiếp nhận</span>}
          {!compactSlots && slot.detail && <span className="mt-1 block text-xs text-slate-600">{slot.detail}</span>}
        </button>)}</div>
      </div>;
    })}
    </div>
    {embedded
      ? <BookingStepActions onBack={onBack}>
          <button type="button" className={bookingButtonClass} disabled={loading || !selectedSlotId || Boolean(error) || continueDisabled} onClick={onContinue}>Tiếp tục</button>
        </BookingStepActions>
      : <div data-booking-continue className={`flex min-h-11 items-center gap-3 ${onBack ? 'justify-between' : 'justify-end'}`}>{onBack && <button type="button" className={bookingBackClass} onClick={onBack}>Quay lại</button>}
          <button type="button" className={bookingButtonClass} disabled={loading || !selectedSlotId || Boolean(error) || continueDisabled} onClick={onContinue}>Tiếp tục</button></div>}
  </section>;
}
