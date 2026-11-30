import type { DetailField } from '@/src/shared/components/admin-table/AdminDetailRow';
import { DEPARTMENT_TYPE_LABELS, ROOM_TYPE_LABELS, SERVICE_ROOM_TYPE_LABELS, STAFF_ROLE_LABELS } from '../data/facility-admin-data';
import type { AdminEntity, Specialty, StaffAccount } from '../types';

export function resourceDetailFields(item: AdminEntity, specialties: Specialty[], staff: StaffAccount[], defaultSlotMinutes?: number): DetailField[] {
  if ('staffCode' in item) return [
    ['Họ tên', item.fullName], ['Mã nhân viên', item.staffCode], ['Email', item.email],
    ['Giới tính', { MALE: 'Nam', FEMALE: 'Nữ', OTHER: 'Khác' }[item.gender]],
    ['Vai trò', item.roles.map(role => STAFF_ROLE_LABELS[role]).join(', ')],
    ['Chuyên khoa', specialties.find(s => s.specialtyId === item.specialtyId)?.name],
    ['Chức danh', item.rankName], ['Trạng thái', { ACTIVE: 'Đang hoạt động', LOCKED: 'Đã khóa', DEACTIVATED: 'Đã nghỉ việc' }[item.status]],
  ];
  const fields: DetailField[] = [['Tên', item.name], ['Mã', item.code], ['Trạng thái', item.active ? 'Đang hoạt động' : 'Tạm ngừng']];
  if ('description' in item) fields.push(['Mô tả', item.description]);
  if ('location' in item) fields.push(
    ['Loại phòng', ROOM_TYPE_LABELS[item.type]], ['Vị trí', item.location],
    ['Chuyên khoa', specialties.find(s => s.specialtyId === item.specialtyId)?.name],
    ['Loại dịch vụ', item.serviceType === 'SERVICE' ? 'Dịch vụ' : item.serviceType],
    ['Thời lượng khung khám', (item.slotMinutes ?? defaultSlotMinutes) == null ? 'Theo cấu hình bệnh viện' : `${item.slotMinutes ?? defaultSlotMinutes} phút`],
    ['Bệnh nhân / khung', item.maxPatients ?? 'Theo cấu hình bệnh viện'],
  );
  else if ('price' in item) fields.push(['Nhóm dịch vụ', item.serviceCategoryName], ['Loại phòng thực hiện', item.roomType ? SERVICE_ROOM_TYPE_LABELS[item.roomType] : undefined], ['Giá niêm yết', `${new Intl.NumberFormat('vi-VN').format(item.price)} ₫`]);
  else if ('specialtyId' in item) fields.push(['Người phụ trách', staff.find(s => s.id === item.leadId)?.fullName]);
  else fields.push(['Loại khoa', DEPARTMENT_TYPE_LABELS[item.type]], ['Trưởng khoa', staff.filter(s => s.active && s.departmentId === item.id && s.roles.includes('DEPARTMENT_HEAD')).map(s => s.fullName).join(', ')]);
  return fields;
}
