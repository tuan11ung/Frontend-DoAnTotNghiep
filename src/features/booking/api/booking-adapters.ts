import type { BookingSlot } from '../models/types/appointment-booking.types';
import type { BookingSlotOption } from '../models/types/booking-view.types';

export function toBookingSlotOption(slot: BookingSlot): BookingSlotOption {
  const { appointmentDate, session, startTime, endTime } = slot.window;
  return { ...slot.window, id: `bhyt:${appointmentDate}:${session}:${startTime}:${endTime}`, remainingCapacity: slot.remainingCapacity };
}
