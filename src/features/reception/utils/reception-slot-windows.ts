import type { BookingSlotOption } from '@/src/features/booking/models/types/booking-view.types';
import { businessNow } from '@/src/shared/lib/business-time';
import type { ReceptionSlot } from '../api/reception-api';

export function isBookable(slot: ReceptionSlot) {
  return slot.remainingCapacity > 0 && slot.bookable !== false;
}

export type ReceptionSlotWindow = ReturnType<typeof groupReceptionSlots>[number];

export function groupReceptionSlots(slots: ReceptionSlot[]) {
  const groups = new Map<string, ReceptionSlot[]>();
  for (const slot of slots) {
    const key = slot.startTime + '/' + slot.endTime;
    const group = groups.get(key);
    if (group) group.push(slot);
    else groups.set(key, [slot]);
  }
  return [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([key, group]) => {
    const available = group.filter(isBookable);
    return {
      key, label: group[0].startTime.slice(0, 5) + '–' + group[0].endTime.slice(0, 5),
      remaining: available.reduce((sum, slot) => sum + slot.remainingCapacity, 0),
      closed: group.some(slot => slot.remainingCapacity > 0) && !available.length,
      slots: group,
    };
  });
}

const businessTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

/** Current business time as HH:mm:ss, comparable with slot times. */
export function businessClock() {
  return businessTime.format(businessNow());
}

export function canChooseWindow(window: ReceptionSlotWindow, date: string, today: string, currentTime: string) {
  return window.remaining > 0 && !window.closed && (date !== today || window.key.split('/')[1] > currentTime);
}

/** Maps grouped reception slots to the tiles of the shared booking slot grid. */
export function toSlotOptions(windows: ReceptionSlotWindow[], date: string, today: string, currentTime: string): BookingSlotOption[] {
  return windows.map(group => {
    const [startTime, endTime] = group.key.split('/');
    const available = canChooseWindow(group, date, today, currentTime);
    return {
      id: group.key, appointmentDate: date, startTime, endTime,
      session: Number(startTime.slice(0, 2)) < 12 ? 'MORNING' : 'AFTERNOON',
      remainingCapacity: available ? group.remaining : undefined,
      current: date === today && startTime <= currentTime && currentTime < endTime,
      disabled: !available,
      detail: available ? undefined : group.closed ? 'Ngừng nhận'
        : date === today && endTime <= currentTime ? 'Đã qua giờ' : 'Hết chỗ',
    };
  });
}

/**
 * Finds the days that have a choosable slot. The reception slot endpoint accepts one date,
 * so days are fetched with at most four requests in flight.
 */
export async function loadAvailableDates({ fromDate, toDate, today, signal, fetchDay, matches }: {
  fromDate: string; toDate: string; today: string; signal: AbortSignal;
  fetchDay: (day: string, signal: AbortSignal) => Promise<ReceptionSlot[]>;
  matches: (slot: ReceptionSlot) => boolean;
}) {
  const dates: string[] = [];
  const cursor = new Date(`${fromDate}T00:00:00Z`);
  while (cursor.toISOString().slice(0, 10) <= toDate) {
    dates.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  const available: string[] = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(4, dates.length) }, async () => {
    while (next < dates.length) {
      signal.throwIfAborted();
      const day = dates[next++];
      const items = await fetchDay(day, signal);
      const time = businessClock();
      if (items.some(slot => matches(slot) && isBookable(slot) && (day !== today || slot.endTime.slice(0, 8) > time))) available.push(day);
    }
  }));
  return available;
}
