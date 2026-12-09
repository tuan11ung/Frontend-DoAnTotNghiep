import type { BookingPatientProfile, BookingSlot } from './types/appointment-booking.types';
import { getDoctorQualification, type DoctorQualification } from './doctor-qualification';
import type { BookingMode } from '../types';

/* Các hàm thuần (không đụng state hay API) của form đặt khám, dùng chung cho trang bệnh nhân và lễ tân. */

/** Dòng trong danh mục trình độ bác sĩ của hệ thống (bệnh nhân và lễ tân trả về cùng dạng này). */
export interface RankLike {
  id: number;
  code: string;
  name: string;
}

/** Khung không trả số chỗ thì coi như còn chỗ. */
export function hasFreeCapacity(slot: BookingSlot): boolean {
  if (slot.remainingCapacity === undefined || slot.remainingCapacity === null) {
    return true;
  }
  return slot.remainingCapacity > 0;
}

/** Trình độ đã chọn ứng với dòng nào trong danh mục rank của hệ thống; null khi chưa chọn hoặc không có. */
export function findRankId(ranks: RankLike[], qualification: DoctorQualification | null): number | null {
  if (qualification === null) {
    return null;
  }
  for (const rank of ranks) {
    if (getDoctorQualification(rank.name) === qualification || getDoctorQualification(rank.code) === qualification) {
      return rank.id;
    }
  }
  return null;
}

/** Người khám chọn sẵn sau khi tải hồ sơ: người đang chọn, rồi hồ sơ bản thân, rồi hồ sơ đầu tiên. */
export function chooseInitialPatientId(profiles: BookingPatientProfile[], currentId: number | null): number | null {
  const current = profiles.find((profile) => profile.id === currentId);
  if (current) {
    return current.id;
  }
  const self = profiles.find((profile) => profile.relationship === 'SELF');
  if (self) {
    return self.id;
  }
  return profiles[0].id;
}

/** Link từ chatbot hoặc trang bác sĩ có thể kèm ?mode=...; chỉ dùng để chọn sẵn hình thức khám lúc mở trang. */
export function readInitialMode(param: string | null): BookingMode | null {
  if (param === 'bhyt') {
    return 'bhyt';
  }
  if (param === 'service' || param === 'demand') {
    return 'demand';
  }
  return null;
}

/** Thông điệp lỗi của exception; không có thì dùng câu mặc định. */
export function errorMessage(caught: unknown, fallback: string): string {
  if (caught instanceof Error) {
    return caught.message;
  }
  return fallback;
}
