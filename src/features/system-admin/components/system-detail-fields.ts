import type { DetailField } from '@/src/shared/components/admin-table/AdminDetailRow';
import { formatDisplayDateTime } from '@/src/shared/utils/date-format';
import { getRankOrderLabel } from '../rank-levels';
import type { HospitalDetail, SystemResource } from '../types';

export function systemDetailFields(item: SystemResource, items: SystemResource[]): DetailField[] {
  const fields: DetailField[] = [['ID', item.id]];
  if ('title' in item) return [...fields, ['Tiêu đề', item.title], ['Tóm tắt', item.summary], ['Nội dung', item.content], ['Chuyên khoa', item.specialtyName], ['Trạng thái', item.published ? 'Đã đăng' : 'Bản nháp'], ['Cập nhật', formatDisplayDateTime(item.updatedAt)]];
  fields.push(['Tên', item.name]);
  if ('code' in item) fields.push(['Mã', item.code]);
  if ('description' in item) fields.push(['Mô tả', item.description]);
  if ('level' in item) fields.push(['Tuyến', { CENTRAL: 'Trung ương', PROVINCIAL: 'Tuyến tỉnh', DISTRICT: 'Tuyến xã' }[item.level]], ['Tỉnh / Thành', item.province], ['Trạng thái', item.status === 'ACTIVE' ? 'Đang hoạt động' : 'Đã tạm ngừng']);
  if ('parentId' in item || 'isActive' in item) fields.push(['Nhóm cha', items.filter(parent => 'isActive' in parent).find(parent => parent.id === item.parentId)?.name], ['Trạng thái', item.isActive ? 'Đang hoạt động' : 'Tạm ngừng']);
  if ('rankOrder' in item) fields.push(['Bậc chuyên môn', getRankOrderLabel(item.rankOrder)]);
  if ('ingredients' in item) fields.push(['Hàm lượng', item.strength], ['Đường dùng', item.route], ['Hoạt chất', item.ingredients.map(entry => `${entry.ingredientName}${entry.strength ? ` — ${entry.strength}` : ''}`).join('\n')], ['Trạng thái', item.active ? 'Đang hoạt động' : 'Tạm ngừng']);
  return fields;
}

export function hospitalDetailFields(item: HospitalDetail): DetailField[] {
  return [...systemDetailFields(item, []), ['Địa chỉ', item.address], ['Hotline', item.hotline], ['Email', item.email], ['Giới thiệu', item.introduction], ['Ca sáng', `${item.morningStart} – ${item.morningEnd}`], ['Ca chiều', `${item.afternoonStart} – ${item.afternoonEnd}`], ['Ngày làm việc', item.workingDays], ['Thời lượng khung khám', `${item.slotMinutes} phút`], ['Sức chứa / khung', item.slotCapacity], ['Tỷ lệ đặt online', `${item.onlinePercent}%`], ['Số tuần đặt trước', item.bookingWeeksAhead], ['Hủy trước giờ khám', `${item.cancelBeforeHours} giờ`], ['Tỷ lệ hoàn tiền', `${item.refundPercent}%`], ['Chính sách', item.policyText], ['Lý do tạm ngừng', item.suspendReason]];
}
