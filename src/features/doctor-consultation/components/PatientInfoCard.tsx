import { businessNow } from '@/src/shared/lib/business-time';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import type { ClinicalPatient } from '../api/consultation-api';

function ageOf(dob: string) {
  const d = new Date(dob); if (Number.isNaN(+d)) return null;
  const n = businessNow(); let a = n.getFullYear() - d.getFullYear();
  if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--;
  return a >= 0 ? a : null;
}

export function PatientInfoCard({ patient }: { patient: ClinicalPatient }) {
  const age = ageOf(patient.dob);
  const gender = patient.gender === 'MALE' ? 'Nam' : patient.gender === 'FEMALE' ? 'Nữ' : 'Khác';
  const fields: [string, string | undefined][] = [
    ['Họ tên', patient.fullName],
    ['Ngày sinh', patient.dob ? `${formatDisplayDate(patient.dob)}${age != null ? ` (${age} tuổi)` : ''}` : undefined],
    ['Giới tính', gender],
    ['CCCD', patient.maskedNationalId],
    ['Số điện thoại', patient.maskedPhone],
    ['Số thẻ BHYT', patient.insuranceNo],
    ['Địa chỉ', patient.address],
  ];
  return (
    <section aria-label="Thông tin bệnh nhân" className="min-w-0 space-y-4 rounded-lg border border-slate-300 bg-white p-5 shadow-card sm:p-6 lg:col-span-5">
      <header>
        <h2 className="relative inline-block pb-2 text-lg font-bold text-ink after:absolute after:bottom-0 after:left-0 after:h-[3px] after:w-16 after:rounded-full after:bg-primary/80 after:content-['']">Thông tin bệnh nhân</h2>
      </header>
      <dl className="grid grid-cols-1 gap-x-4 gap-y-4 text-base sm:grid-cols-2 sm:gap-x-5">
        {fields.map(([label, value]) => (
          <div key={label} className={`min-w-0 space-y-1 ${label === 'Địa chỉ' ? 'sm:col-span-2' : ''}`}>
            <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
            <dd className={`break-words leading-6 ${value ? 'font-semibold text-ink' : 'font-medium text-ink-muted'} ${label === 'CCCD' || label.includes('điện thoại') || label.includes('BHYT') ? 'tabular-nums' : ''}`}>{value || 'Chưa cập nhật'}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
