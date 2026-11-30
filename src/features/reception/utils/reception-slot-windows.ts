import type { ReceptionSlot } from '../api/reception-api';

export function isBookable(slot: ReceptionSlot) {
  return slot.remainingCapacity > 0 && slot.bookable !== false;
}

export function groupReceptionSlots(slots: ReceptionSlot[]) {
  const groups = new Map<string, ReceptionSlot[]>();
  for (const slot of slots) {
    const key = slot.startTime + '/' + slot.endTime;
    const group = groups.get(key);
    if (group) group.push(slot);
    else groups.set(key, [slot]);
  }
  const load = (slot: ReceptionSlot) => (slot.onlineBooked ?? 0) + (slot.offlineBooked ?? 0);
  return [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([key, group]) => {
    const available = group.filter(isBookable).sort((a, b) => load(a) - load(b) || a.roomId - b.roomId || a.timeSlotId - b.timeSlotId);
    return {
      key, room: available[0], label: group[0].startTime.slice(0, 5) + '–' + group[0].endTime.slice(0, 5),
      remaining: available.reduce((sum, slot) => sum + slot.remainingCapacity, 0),
      closed: group.some(slot => slot.remainingCapacity > 0) && !available.length,
    };
  });
}
