import Link from 'next/link';
import { StatusBadge } from '@/src/shared/components/StatusBadge';
import type { ResultEncounter } from '../models/types/patient-results.types';
import { availableEncounterText, formatResultDate, patientResultsHref } from '../utils/result-format';
import { encounterStatuses } from './patient-result-styles';

/** Một dòng lần khám trong trang Lịch sử khám; bấm chỗ nào trên dòng cũng mở chi tiết. */
export function PatientEncounterCard({ encounter, diagnosis, specialty }: {
  encounter: ResultEncounter;
  /** undefined: chẩn đoán đang được tải. */
  diagnosis: string | undefined;
  specialty: string | undefined;
}) {
  const formattedDate = formatResultDate(encounter.visitDate);
  const status = encounterStatuses[encounter.status];

  let facility = availableEncounterText(encounter.facilityName);
  if (!facility) facility = 'Lần khám';

  let diagnosisContent = <span className="font-medium text-ink-muted">Đang tải…</span>;
  if (diagnosis !== undefined) {
    diagnosisContent = <span className="min-w-0 wrap-anywhere font-bold text-ink">{diagnosis}</span>;
  }

  const facts: [label: string, value: string][] = [
    ['Ngày khám', formattedDate],
    ['Chuyên khoa', specialty ?? '…'],
    ['Cơ sở', facility],
  ];

  return <article data-encounter={encounter.id} className="relative flex flex-col justify-between gap-3 py-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:gap-6">
    <div className="min-w-0 space-y-1.5">
      <h3 className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-base leading-6">
        <span className="font-semibold text-ink-muted">Chẩn đoán:</span>
        {diagnosisContent}
        {encounter.status === 'IN_PROGRESS' && <StatusBadge tone={status.tone}>{status.label}</StatusBadge>}
      </h3>
      <dl className="flex flex-wrap gap-x-8 gap-y-1 text-sm leading-6">
        {facts.map(([label, value]) => <div key={label} className="flex min-w-0 items-baseline gap-2">
          <dt className="shrink-0 text-xs font-semibold text-ink-muted">{label}:</dt>
          <dd className="min-w-0 wrap-anywhere text-ink tabular-nums">{value}</dd>
        </div>)}
      </dl>
    </div>
    <Link href={patientResultsHref(encounter.patientId, encounter.id)} aria-label={`Xem chi tiết lần khám tại ${facility} ngày ${formattedDate}`}
      className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-tint-border bg-tint px-4 text-sm font-semibold text-primary after:absolute after:inset-0 hover:bg-tint-border focus-visible:outline-2 focus-visible:outline-primary sm:min-h-10">
      Xem chi tiết
    </Link>
  </article>;
}
