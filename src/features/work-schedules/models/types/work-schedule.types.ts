export type ScheduleSession = 'MORNING' | 'AFTERNOON';
export type ScheduleStatus = 'DRAFT' | 'ACTIVE' | 'CANCELLED';

export interface ScheduleRoom {
  roomId: number;
  code: string;
  name: string;
  roomType: string;
  serviceType?: 'BHYT' | 'SERVICE' | null;
  active: boolean;
}
export interface ScheduleShift {
  session: ScheduleSession;
  label: string;
  startTime: string;
  endTime: string;
}
export interface ShiftLock {
  session: ScheduleSession;
  lockReason: string | null;
}
export interface ScheduleAssignment {
  scheduleId: number;
  roomId: number;
  workDate: string;
  session: ScheduleSession;
  staffId: number;
  doctorName: string;
  status: ScheduleStatus;
  updatedAt: string | null;
  locked: boolean;
  lockReason: string | null;
}
// Internal view model for one grid cell (room x date x session); built on the FE, not sent by the BE.
export interface ScheduleCellView {
  roomId: number;
  date: string;
  session: ScheduleSession;
  scheduleId: number | null;
  staffId: number | null;
  doctorName: string | null;
  status: ScheduleStatus | null;
  updatedAt: string | null;
  locked: boolean;
  lockReason: string | null;
}
export interface ScheduleDay {
  date: string;
  locked: boolean;
  lockReason: string | null;
  shiftLocks: ShiftLock[];
}
export interface WorkScheduleWeek {
  weekStart: string;
  specialtyId: number;
  shifts: ScheduleShift[];
  rooms: ScheduleRoom[];
  days: ScheduleDay[];
  assignments: ScheduleAssignment[];
}
export interface ScheduleSpecialty { id: number; name: string }
export interface DoctorAssignmentOption {
  id: number;
  name: string;
  disabled: boolean;
  assignedRoom?: string;
}
export interface SelectedScheduleCell {
  roomId: number;
  date: string;
  session: ScheduleSession;
  trigger: HTMLButtonElement;
}
export interface DraftEdit { staffId: number | null; doctorName: string | null }
export type DraftEdits = Record<string, DraftEdit>;
export interface DraftChange {
  action: 'CREATE' | 'UPDATE' | 'REMOVE';
  scheduleId?: number;
  roomId?: number;
  workDate?: string;
  session?: ScheduleSession;
  staffId?: number;
  expectedStaffId?: number;
  expectedUpdatedAt?: string | null;
}
export interface WeekRequest { weekStart: string; specialtyId: number }
