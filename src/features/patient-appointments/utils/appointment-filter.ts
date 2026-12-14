import { isAppointmentExpired } from '@/src/features/appointment-tracking/utils/appointment-tracking';
import type { AppointmentFilterTab, PatientAppointment } from '../models/types/appointment.types';

/** Bộ lọc ngoài tab: hồ sơ người khám, từ khóa và khoảng ngày khám (ISO yyyy-MM-dd, rỗng = bỏ qua). */
export interface AppointmentFilters {
  profileId: string;
  keyword: string;
  fromIso: string;
  toIso: string;
  /** Bộ lọc nâng cao; 'ALL' = bỏ qua. */
  hospitalId: string;
  doctorName: string;
  session: string;
  /** Chuyên khoa theo id; 'ALL' = bỏ qua. */
  specialtyId: string;
}

/** Lịch vắng mặt: bỏ hẹn (NO_SHOW), hoặc đã quá ngày mà vẫn chưa check-in (thẻ hiện "Vắng mặt"). */
export function isAbsentAppointment(appointment: PatientAppointment, today: string): boolean {
  if (appointment.status === 'NO_SHOW') {
    return true;
  }
  return appointment.status === 'BOOKED' && isAppointmentExpired(appointment, today);
}

export function matchesAppointmentTab(appointment: PatientAppointment, tab: AppointmentFilterTab, today: string): boolean {
  if (tab === 'ALL') {
    return true;
  }
  const expired = isAppointmentExpired(appointment, today);
  if (tab === 'UPCOMING') {
    return ['BOOKED', 'PENDING_SPECIALTY'].includes(appointment.status) && !expired;
  }
  if (tab === 'ONGOING') {
    return ['CHECKED_IN', 'IN_PROGRESS'].includes(appointment.status);
  }
  if (tab === 'ABSENT') {
    return isAbsentAppointment(appointment, today);
  }
  if (tab === 'HISTORY') {
    if (isAbsentAppointment(appointment, today)) {
      return false;
    }
    return appointment.status === 'COMPLETED' || expired;
  }
  return appointment.status === 'CANCELLED';
}

function matchesProfile(appointment: PatientAppointment, profileId: string): boolean {
  if (profileId === 'ALL') {
    return true;
  }
  if (profileId === 'SELF') {
    return appointment.targetType === 'SELF';
  }
  return appointment.patientId === profileId;
}

function matchesKeyword(appointment: PatientAppointment, keyword: string): boolean {
  const query = keyword.trim().toLocaleLowerCase('vi-VN');
  if (query === '') {
    return true;
  }
  const searchable = [appointment.hospitalName, appointment.doctorName, appointment.patientName, appointment.specialtyName];
  for (const text of searchable) {
    if (text && text.toLocaleLowerCase('vi-VN').includes(query)) {
      return true;
    }
  }
  return false;
}

/** Áp hồ sơ, từ khóa, khoảng ngày khám và bộ lọc nâng cao (bệnh viện, bác sĩ, buổi khám); tab được lọc riêng để đếm số lượng từng tab. */
export function matchesAppointmentFilters(appointment: PatientAppointment, filters: AppointmentFilters): boolean {
  if (!matchesProfile(appointment, filters.profileId)) {
    return false;
  }
  if (!matchesKeyword(appointment, filters.keyword)) {
    return false;
  }
  if (filters.fromIso !== '' && appointment.workDate < filters.fromIso) {
    return false;
  }
  if (filters.toIso !== '' && appointment.workDate > filters.toIso) {
    return false;
  }
  if (filters.hospitalId !== 'ALL' && appointment.hospitalId !== filters.hospitalId) {
    return false;
  }
  if (filters.doctorName !== 'ALL' && (appointment.doctorName ? appointment.doctorName.trim() : '') !== filters.doctorName) {
    return false;
  }
  if (filters.session !== 'ALL' && appointment.session !== filters.session) {
    return false;
  }
  if (filters.specialtyId !== 'ALL' && appointment.specialtyId !== filters.specialtyId) {
    return false;
  }
  return true;
}
