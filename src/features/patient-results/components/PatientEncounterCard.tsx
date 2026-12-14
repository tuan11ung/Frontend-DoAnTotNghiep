import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { StatusBadge } from '@/src/shared/components/StatusBadge';
import { DATA_LABEL, DATA_ROW, DATA_VALUE } from '@/src/shared/styles/public-typography';
import type { ResultEncounter } from '../models/types/patient-results.types';
import { availableEncounterText, formatResultDate, patientResultsHref } from '../utils/result-format';
import { encounterStatuses, resultSecondary } from './patient-result-styles';

/** Câu mô tả tiến độ cận lâm sàng của một lần khám. */
function servicesText(encounter: ResultEncounter): string {
  const total = encounter.services.length;
  if (total > 0) {
    const readyCount = encounter.services.filter(service => service.status === 'RESULT_READY').length;
    return `${readyCount}/${total} dịch vụ đã có kết quả`;
  }
  if (encounter.cancelledServiceCount) {
    return `${encounter.cancelledServiceCount} dịch vụ đã hủy`;
  }
  return 'Không có chỉ định';
}

/** Ô ngày khám: ngày cỡ lớn, tháng/năm cỡ nhỏ. formattedDate dạng dd/mm/yyyy. */
function VisitDateTile({ isoDate, formattedDate }: { isoDate: string; formattedDate: string }) {
  const parts = formattedDate.split('/');
  let content = <span className="text-sm font-semibold text-ink-muted">{formattedDate}</span>;
  if (parts.length === 3) {
    const [day, month, year] = parts;
    content = <>
      <span className="block text-3xl leading-none font-extrabold text-primary tabular-nums">{day}</span>
      <span className="mt-1.5 block text-sm leading-tight font-semibold whitespace-nowrap text-ink-muted tabular-nums">{month}/{year}</span>
    </>;
  }
  return <time dateTime={isoDate} aria-label={`Ngày khám ${formattedDate}`} className="grid w-20 shrink-0 content-center justify-items-center self-start rounded-xl bg-tint px-2 py-3 text-center sm:w-24 sm:self-stretch">{content}</time>;
}

/** Card một lần khám trong trang Lịch sử khám; bấm chỗ nào trên card cũng mở chi tiết. */
export function PatientEncounterCard({ encounter }: { encounter: ResultEncounter }) {
  const formattedDate = formatResultDate(encounter.visitDate);
  const status = encounterStatuses[encounter.status];

  let facility = availableEncounterText(encounter.facilityName);
  if (!facility) facility = 'Lần khám';

  const rows: [label: string, value: string | undefined][] = [
    ['Chuyên khoa', availableEncounterText(encounter.specialty)],
    ['Bác sĩ', availableEncounterText(encounter.doctorName)],
    ['Cận lâm sàng', servicesText(encounter)],
  ];

  return <article data-encounter={encounter.id} className="relative flex flex-wrap items-center gap-4 rounded-lg py-5 transition-colors hover:bg-slate-50 sm:flex-nowrap sm:gap-6">
    <div className="flex min-w-0 flex-1 basis-full items-start gap-4 sm:basis-auto sm:gap-6">
      <VisitDateTile isoDate={encounter.visitDate} formattedDate={formattedDate} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h2 className="min-w-0 wrap-anywhere text-lg leading-7 font-bold text-ink">{facility}</h2>
          <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
        </div>
        <div aria-hidden="true" className="mt-1 h-px w-48 max-w-full rounded-full bg-danger" />
        <dl className="mt-2 space-y-1">
          {rows.map(([label, value]) => {
            // Cơ sở chưa cung cấp thì bỏ hẳn dòng đó.
            if (!value) return null;
            return <div key={label} className={`${DATA_ROW} grid-cols-[6.5rem_minmax(0,1fr)]! sm:grid-cols-[8.5rem_minmax(0,1fr)]!`}>
              <dt className={DATA_LABEL}>{label}</dt>
              <dd className={`wrap-anywhere ${DATA_VALUE}`}>{value}</dd>
            </div>;
          })}
        </dl>
      </div>
    </div>
    <Link href={patientResultsHref(encounter.patientId, encounter.id)} aria-label={`Xem chi tiết lần khám tại ${facility} ngày ${formattedDate}`}
      className={`${resultSecondary} w-full shrink-0 after:absolute after:inset-0 after:rounded-lg sm:w-auto`}>
      Xem chi tiết<ChevronRight aria-hidden="true" className="size-4" />
    </Link>
  </article>;
}
