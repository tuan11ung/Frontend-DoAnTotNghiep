'use client';

import { BookingCalendar } from './BookingCalendar';
import { BookingScheduleStep } from './BookingScheduleStep';
import { toBookingSlotOption } from '../api/booking-adapters';
import type { BookingSlot } from '../models/types/appointment-booking.types';

export { bookingInputClass, bookingButtonClass, bookingBackClass } from './booking-styles';
export { formatDisplayDate as displayBookingDate } from '@/src/shared/utils/date-format';
export { BookingSuccessStep as BookingSuccess } from './BookingSuccessStep';

/** Adapt BHYT selection to the shared schedule UI without changing its booking payload. */
export function ScheduleStep({ hospitalId, specialtyId, date, minDate, maxDate, slots, loading, error, bookingError, selectedSlot, onDate, onSlot, onBack, onContinue }: {
  hospitalId: number; specialtyId: number | null;
  date: string; minDate: string; maxDate: string; slots: BookingSlot[]; loading: boolean; error?: string; bookingError?: string; selectedSlot: BookingSlot | null;
  onDate: (value: string) => void; onSlot: (slot: BookingSlot) => void; onBack?: () => void; onContinue: () => void;
}) {
  return <BookingScheduleStep
    title={specialtyId === null ? 'Chọn ngày và khung giờ mong muốn' : 'Chọn ngày và khung giờ dự kiến check-in'}
    description={specialtyId === null ? 'Khung giờ sẽ được xác nhận sau khi lễ tân phân chuyên khoa.' : 'Đây là khoảng thời gian dự kiến có mặt tại bệnh viện, không phải giờ bắt đầu khám.'}
    calendar={<BookingCalendar hospitalId={hospitalId} specialtyId={specialtyId} date={date} minDate={minDate} maxDate={maxDate} onDate={onDate} />}
    minDate={minDate} maxDate={maxDate} date={date} slots={slots.map(toBookingSlotOption)}
    selectedSlotId={selectedSlot ? toBookingSlotOption(selectedSlot).id : null}
    loading={loading} error={error} bookingError={bookingError}
    onSlot={id => { const selected = slots.find(slot => toBookingSlotOption(slot).id === id); if (selected) onSlot(selected); }}
    onBack={onBack} onContinue={onContinue} />;
}
