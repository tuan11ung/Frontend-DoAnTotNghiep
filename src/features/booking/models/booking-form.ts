/* Quy tắc kiểm tra form đặt khám, dùng chung cho luồng BHYT và luồng theo yêu cầu. */

/** Các mục bắt buộc của form; true nghĩa là đã chọn hoặc nhập xong. */
export interface BookingFormProgress {
  patient: boolean;
  mode: boolean;
  hospital: boolean;
  specialty: boolean;
  qualification: boolean;
  slot: boolean;
  reason: boolean;
}

// Thứ tự trong danh sách này trùng với thứ tự các ô trên form.
const fieldNames: [keyof BookingFormProgress, string][] = [
  ['patient', 'người khám'],
  ['mode', 'hình thức khám'],
  ['hospital', 'cơ sở y tế'],
  ['specialty', 'chuyên khoa'],
  ['qualification', 'trình độ bác sĩ'],
  ['slot', 'khung giờ khám'],
  ['reason', 'lý do khám'],
];

/** Tên các mục còn thiếu. Danh sách rỗng nghĩa là được phép gửi form. */
export function getMissingBookingFields(progress: BookingFormProgress): string[] {
  const missing: string[] = [];
  for (const [field, name] of fieldNames) {
    if (!progress[field]) {
      missing.push(name);
    }
  }
  return missing;
}

/** Lỗi hiển thị ở khu vực khung giờ; undefined nghĩa là không có lỗi. */
export function getSlotsError(date: string, validDate: boolean, loadError: string | undefined): string | undefined {
  if (date && !validDate) {
    return 'Ngày khám nằm ngoài thời gian cơ sở cho phép đặt.';
  }
  return loadError;
}
