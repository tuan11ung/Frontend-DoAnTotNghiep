import { useSyncExternalStore } from 'react';

/** Phòng và ca mà bảng gọi số công khai cần hiển thị, do trang hàng chờ bác sĩ công bố cho header. */
export interface CallBoardTarget {
  hospitalId: number;
  scheduleId: string;
}

let current: CallBoardTarget | null = null;
const listeners = new Set<() => void>();

export function setCallBoardTarget(target: CallBoardTarget | null) {
  if (current === target) return;
  if (current !== null && target !== null && current.hospitalId === target.hospitalId && current.scheduleId === target.scheduleId) return;
  current = target;
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function getSnapshot() {
  return current;
}

function getServerSnapshot() {
  return null;
}

export function useCallBoardTarget(): CallBoardTarget | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
