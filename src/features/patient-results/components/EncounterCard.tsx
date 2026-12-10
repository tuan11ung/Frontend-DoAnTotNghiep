import Link from 'next/link';
import { ArrowRight, Building2, CheckCircle2, ClipboardList, Clock3, FileCheck2, Stethoscope } from 'lucide-react';
import { StatusBadge } from '@/src/shared/components/StatusBadge';
import type { ResultEncounter, ResultPatient } from '../models/types/patient-results.types';
import { formatResultDate, patientResultsHref } from '../utils/result-format';

/** Card lần khám trên màn hình bác sĩ; màn bệnh nhân dùng PatientEncounterCard. */
export function EncounterCard({ encounter, patient, detail = false }: { encounter: ResultEncounter; patient: ResultPatient; detail?: boolean }) {
  const completed = encounter.status === 'COMPLETED';
  const readyCount = encounter.services.filter((service) => service.status === 'RESULT_READY').length;
  const formattedDate = formatResultDate(encounter.visitDate);
  const href = patientResultsHref(encounter.patientId, encounter.id);

  return (
    <article data-encounter={encounter.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-md sm:p-6">
      <div className="flex items-start gap-3 sm:gap-5">
        <div className="flex shrink-0 flex-col items-center rounded-xl border border-tint-border bg-tint p-2 text-primary"><span className="text-[10px] font-bold">Ngày khám</span><time dateTime={encounter.visitDate} className="mt-1 text-xs font-bold tabular-nums">{formattedDate}</time></div>
        <div className="grid min-w-0 flex-1 gap-3 min-[480px]:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <h2 className="break-words text-lg leading-snug font-extrabold text-slate-900 sm:text-xl">{detail ? patient.name : <Link href={href} className="rounded-sm hover:text-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-pressed">{patient.name}</Link>}</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">CCCD: <span className="break-all font-mono font-semibold tracking-wide text-slate-700">{patient.nationalId || 'Chưa cập nhật'}</span></p>
            <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-slate-500"><Building2 aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-slate-400" />{encounter.facilityName}</p>
            <p className="mt-1.5 break-all font-mono text-[10px] text-slate-400">{encounter.code}</p>
          </div>
          <StatusBadge tone={completed ? 'success' : 'warning'}>{completed ? <CheckCircle2 aria-hidden="true" className="size-3.5" /> : <Clock3 aria-hidden="true" className="size-3.5" />}{completed ? 'Hoàn thành' : 'Đang thực hiện'}</StatusBadge>
        </div>
      </div>
      <dl className="mt-5 grid gap-x-6 gap-y-3 text-xs leading-relaxed text-slate-600 sm:grid-cols-2">
        <div><dt className="inline text-slate-400">{patient.birthDate ? 'Ngày sinh' : 'Năm sinh'}: </dt><dd className="inline font-semibold text-slate-700">{patient.birthDate ? formatResultDate(`${patient.birthDate}T00:00:00+07:00`) : patient.birthYear}</dd><dt className="ml-3 inline text-slate-400">Giới tính: </dt><dd className="inline font-semibold text-slate-700">{patient.gender || 'Chưa cập nhật'}</dd></div>
        <div className="flex items-start gap-2"><Stethoscope aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-slate-400" /><dt className="shrink-0 text-slate-400">Diện điều trị:</dt><dd className="font-semibold text-slate-700">Khám ngoại trú</dd></div>
        <div className="flex items-start gap-2"><ClipboardList aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-slate-400" /><dt className="shrink-0 text-slate-400">Chuyên khoa:</dt><dd className="font-semibold text-slate-700">{encounter.specialty}</dd></div>
        <div><dt className="inline text-slate-400">Bác sĩ: </dt><dd className="inline font-semibold text-slate-700">{encounter.doctorName}</dd></div>
      </dl>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="inline-flex items-center gap-2 text-[11px] text-slate-500"><FileCheck2 aria-hidden="true" className={`size-4 shrink-0 ${readyCount === encounter.services.length && readyCount > 0 ? 'text-emerald-600' : 'text-primary'}`} /><span><strong className="font-bold text-slate-700">{readyCount}/{encounter.services.length}</strong> dịch vụ đã có kết quả</span></p>
        <div className="flex flex-wrap items-center gap-2">
          {!detail && <Link href={href} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-[11px] font-bold text-white transition-colors hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed">Xem kết quả<ArrowRight aria-hidden="true" className="size-3.5" /></Link>}
        </div>
      </div>
    </article>
  );
}
