import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { FIELD_LABEL } from '@/src/shared/styles/public-typography';
import type { ReceptionPatient } from '../api/reception-api';

function genderLabel(gender: ReceptionPatient['gender']): string {
  if (gender === 'MALE') {
    return 'Nam';
  }
  if (gender === 'FEMALE') {
    return 'Nữ';
  }
  return 'Khác';
}

/** Thông tin bệnh nhân đang đăng ký khám, chỉ đọc (lễ tân đã chọn bệnh nhân ở bước tra cứu). */
export function PatientReadonlyCard({ patient }: { patient: ReceptionPatient }) {
  const rows: { label: string; value: string | null | undefined }[] = [
    { label: 'Họ tên', value: patient.fullName },
    { label: 'Mã bệnh nhân', value: patient.patientCode },
    { label: 'Ngày sinh', value: formatDisplayDate(patient.dob) },
    { label: 'Giới tính', value: genderLabel(patient.gender) },
    { label: 'CCCD', value: patient.maskedNationalId },
    { label: 'Điện thoại', value: patient.maskedPhone },
    { label: 'Email', value: patient.email },
  ];

  return <section aria-labelledby="reception-booking-patient" className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
    <h2 id="reception-booking-patient" className={FIELD_LABEL}>Thông tin người khám</h2>
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map((row) => {
        let text = 'Chưa cập nhật';
        let valueClass = 'text-ink-muted';
        if (row.value) {
          text = row.value;
          valueClass = 'text-ink';
        }
        return <div key={row.label} className="min-w-0 space-y-0.5">
          <dt className="text-xs font-semibold text-ink-muted">{row.label}</dt>
          <dd className={`break-words text-sm font-medium ${valueClass}`}>{text}</dd>
        </div>;
      })}
    </dl>
  </section>;
}
