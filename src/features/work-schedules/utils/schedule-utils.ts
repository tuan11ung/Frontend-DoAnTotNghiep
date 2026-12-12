import { businessNow } from '@/src/shared/lib/business-time';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import type {
  DraftChange, DraftEdits, ScheduleAssignment, ScheduleCellView, ScheduleDay, ScheduleRoom, ScheduleSession, WorkScheduleWeek,
} from '../models/types/work-schedule.types';

export function getScheduleToday(now = businessNow()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value;
  return `${value('year')}-${value('month')}-${value('day')}`;
}

export function getDoctorDisplayName(name: string): string {
  const prefix = name.startsWith('BS.') ? 'BS. ' : '';
  const words = name.replace(/^BS\.\s*/, '').trim().split(/\s+/);
  return `${prefix}${words.length > 2 ? `${words[0]} ${words[words.length - 1]}` : words.join(' ')}`;
}

export function addScheduleDays(date: string, days: number): string {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}
export function getScheduleMonday(date = getScheduleToday()): string {
  const day = new Date(`${date}T12:00:00Z`).getUTCDay();
  return addScheduleDays(date, -(day === 0 ? 6 : day - 1));
}
export function scheduleDateLabel(date: string, weekday = false): string {
  const label = formatDisplayDate(date);
  if (!weekday || label === '—') return label;
  const day = new Intl.DateTimeFormat('vi-VN', { timeZone: 'UTC', weekday: 'short' }).format(new Date(`${date}T12:00:00Z`));
  return `${day === 'CN' ? 'Chủ nhật' : day}, ${label}`;
}
export const cellKey = (roomId: number, date: string, session: ScheduleSession) => `${roomId}:${date}:${session}`;
export function displayedCell(cell: ScheduleCellView, edits: DraftEdits): ScheduleCellView {
  const edit = edits[cellKey(cell.roomId, cell.date, cell.session)];
  return edit ? { ...cell, ...edit } : cell;
}

// Index of assignments by room/date/session, like a Map<String, Assignment> built once per render.
export function buildAssignmentIndex(week: WorkScheduleWeek): Map<string, ScheduleAssignment> {
  const index = new Map<string, ScheduleAssignment>();
  for (const assignment of week.assignments) {
    index.set(cellKey(assignment.roomId, assignment.workDate, assignment.session), assignment);
  }
  return index;
}

function buildCellView(room: ScheduleRoom, day: ScheduleDay, session: ScheduleSession,
  assignment: ScheduleAssignment | undefined, locked: boolean, lockReason: string | null): ScheduleCellView {
  const cell: ScheduleCellView = {
    roomId: room.roomId, date: day.date, session,
    scheduleId: null, staffId: null, doctorName: null, status: null, updatedAt: null,
    locked, lockReason,
  };
  // Keep the doctor info even when the cell is locked, so the grid can still show the name.
  if (assignment) {
    cell.scheduleId = assignment.scheduleId;
    cell.staffId = assignment.staffId;
    cell.doctorName = assignment.doctorName;
    cell.status = assignment.status;
    cell.updatedAt = assignment.updatedAt;
  }
  return cell;
}

function findShiftLockReason(day: ScheduleDay, session: ScheduleSession): string | null {
  for (const shiftLock of day.shiftLocks) {
    if (shiftLock.session === session) return shiftLock.lockReason;
  }
  return null;
}

function hasShiftLock(day: ScheduleDay, session: ScheduleSession): boolean {
  return day.shiftLocks.some((shiftLock) => shiftLock.session === session);
}

// Builds one grid cell. Priority: day lock, inactive room, assignment, shift lock, empty open cell.
// An assignment keeps its own lock from the BE: its end time may differ from the shift's configured end.
export function resolveCell(week: WorkScheduleWeek, index: Map<string, ScheduleAssignment>,
  room: ScheduleRoom, day: ScheduleDay, session: ScheduleSession, today: string): ScheduleCellView {
  const assignment = index.get(cellKey(room.roomId, day.date, session));
  const isPast = day.date < today;
  if (day.locked || isPast) {
    let dayReason = day.lockReason;
    if (dayReason === null && isPast) dayReason = 'SCHEDULE_WORK_DATE_PAST';
    return buildCellView(room, day, session, assignment, true, dayReason);
  }
  if (!room.active) {
    return buildCellView(room, day, session, assignment, true, 'SCHEDULE_ROOM_INACTIVE');
  }
  if (assignment) {
    return buildCellView(room, day, session, assignment, assignment.locked, assignment.lockReason);
  }
  if (hasShiftLock(day, session)) {
    return buildCellView(room, day, session, undefined, true, findShiftLockReason(day, session));
  }
  return buildCellView(room, day, session, undefined, false, null);
}

export function findCellView(week: WorkScheduleWeek, roomId: number, date: string,
  session: ScheduleSession, today: string): ScheduleCellView | null {
  const room = week.rooms.find((item) => item.roomId === roomId);
  const day = week.days.find((item) => item.date === date);
  if (!room || !day) return null;
  return resolveCell(week, buildAssignmentIndex(week), room, day, session, today);
}

export function buildDraftChanges(week: WorkScheduleWeek, edits: DraftEdits, today: string): DraftChange[] {
  const index = buildAssignmentIndex(week);
  const changes: DraftChange[] = [];
  for (const day of week.days) {
    for (const room of week.rooms) {
      for (const shift of week.shifts) {
        const cell = resolveCell(week, index, room, day, shift.session, today);
        const change = buildCellChange(cell, edits[cellKey(cell.roomId, cell.date, cell.session)]);
        if (change) changes.push(change);
      }
    }
  }
  return changes;
}

function buildCellChange(cell: ScheduleCellView, edit: DraftEdits[string] | undefined): DraftChange | null {
  if (!edit || edit.staffId === cell.staffId) return null;
  if (cell.scheduleId === null) {
    if (edit.staffId === null) return null;
    return { action: 'CREATE', roomId: cell.roomId, workDate: cell.date, session: cell.session, staffId: edit.staffId };
  }
  if (cell.status !== 'DRAFT' || cell.staffId === null) throw new Error('Ca đã công bố không thể lưu nháp. Vui lòng tải lại lịch.');
  const snapshot = { scheduleId: cell.scheduleId, expectedStaffId: cell.staffId, expectedUpdatedAt: cell.updatedAt };
  if (edit.staffId === null) return { ...snapshot, action: 'REMOVE' };
  return { ...snapshot, action: 'UPDATE', staffId: edit.staffId };
}
const LOCK_REASONS: Record<string, string> = {
  SCHEDULE_WORK_DATE_PAST: 'Ngày đã qua, không thể sửa phân công.',
  SCHEDULE_SESSION_ENDED: 'Ca đã kết thúc, không thể phân công bác sĩ.',
  SCHEDULE_TODAY_ALREADY_ASSIGNED: 'Ca hôm nay đã công bố, không thể đổi hoặc bỏ phân công.',
  SCHEDULE_ROOM_INACTIVE: 'Phòng đã ngừng hoạt động.',
  SCHEDULE_WORK_SCHEDULE_HAS_BOOKINGS: 'Ca có lịch hẹn hiệu lực, không thể sửa phân công.',
  SCHEDULE_NON_WORKING_DAY: 'Không thuộc ngày làm việc của bệnh viện.',
};
export const scheduleLockLabel = (reason: string | null) => reason ? LOCK_REASONS[reason] ?? 'Ca đang bị khóa.' : '';
