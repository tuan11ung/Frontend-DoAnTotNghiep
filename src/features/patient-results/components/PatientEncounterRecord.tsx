import { CalendarCheck2, MessageSquareText, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { GROUP_TITLE } from '@/src/shared/styles/public-typography';
import type { EncounterRecord, ResultEncounter } from '../models/types/patient-results.types';
import { formatResultDate, formatResultTime } from '../utils/result-format';

const bodyText = 'wrap-anywhere whitespace-pre-wrap text-base leading-6 font-medium text-ink';
const emptyText = 'text-base leading-6 font-medium text-ink-muted';
const sideBlock = 'rounded-lg border border-slate-200 p-4';
const sideTitle = 'flex items-center gap-2 text-base font-semibold text-ink';
const unavailable = 'Cơ sở chưa cung cấp.';

/** Có dữ liệu thì in đậm màu chữ chính, không có thì in mờ để mắt bỏ qua. */
function TextValue({ value, fallback = unavailable }: { value?: string; fallback?: string }) {
  if (!value) return <p className={emptyText}>{fallback}</p>;
  return <p className={bodyText}>{value}</p>;
}

function formatTimestamp(value?: string): string | undefined {
  if (!value) return undefined;
  return `${formatResultDate(value)} · ${formatResultTime(value)}`;
}

/** Khối chẩn đoán: thứ người bệnh cần đọc đầu tiên nên được tô nền riêng. */
function DiagnosisSummary({ record }: { record?: EncounterRecord }) {
  let primary: NonNullable<EncounterRecord['diagnoses']> = [];
  let secondary: NonNullable<EncounterRecord['diagnoses']> = [];
  let conclusion: string | undefined;
  if (record) {
    conclusion = record.conclusion;
    if (record.diagnoses) {
      primary = record.diagnoses.filter(item => item.primary);
      secondary = record.diagnoses.filter(item => !item.primary);
    }
  }

  let primaryContent: ReactNode = <p className={`mt-1 ${emptyText}`}>Chưa có chẩn đoán chính được cung cấp.</p>;
  if (primary.length > 0) {
    primaryContent = <ul className="mt-1 space-y-1.5">
      {primary.map((item, index) => <li key={`${item.code}:${index}`} className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="min-w-0 wrap-anywhere text-xl leading-7 font-bold text-ink">{item.name || item.code}</span>
        {item.code && item.name && <span className="rounded-md bg-white px-2 py-0.5 text-sm font-semibold text-primary">ICD {item.code}</span>}
      </li>)}
    </ul>;
  }

  return <section aria-labelledby="visit-diagnosis" className="rounded-lg bg-tint p-4 sm:p-5">
    <h2 id="visit-diagnosis" className="text-sm font-semibold text-primary">Chẩn đoán chính</h2>
    {primaryContent}
    {secondary.length > 0 && <div className="mt-3">
      <h3 className="text-sm font-semibold text-ink-muted">Chẩn đoán kèm theo</h3>
      <ul className="mt-1 space-y-1">
        {secondary.map((item, index) => <li key={`${item.code}:${index}`} className={bodyText}>
          {item.name}{item.code && <span className="text-sm text-ink-muted"> (ICD {item.code})</span>}
        </li>)}
      </ul>
    </div>}
    <div className="mt-4 border-t border-tint-border pt-3">
      <h3 className="mb-1 text-sm font-semibold text-ink-muted">Kết luận của bác sĩ</h3>
      <TextValue value={conclusion} />
    </div>
  </section>;
}

function Examination({ record }: { record?: EncounterRecord }) {
  const rows = [
    { label: 'Lý do khám', value: record?.reason },
    { label: 'Triệu chứng', value: record?.symptoms },
    { label: 'Ghi nhận thăm khám', value: record?.examination },
  ];
  let vitals: NonNullable<EncounterRecord['vitals']> = [];
  let timeline: NonNullable<EncounterRecord['timeline']> = [];
  if (record && record.vitals) vitals = record.vitals;
  if (record && record.timeline) timeline = record.timeline;

  return <section aria-labelledby="visit-examination">
    <h2 id="visit-examination" className={GROUP_TITLE}>Thăm khám</h2>
    <dl className="mt-2 divide-y divide-slate-100">
      {rows.map(row => <div key={row.label} className="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
        <dt className="text-base font-medium text-ink-muted">{row.label}</dt>
        <dd className="min-w-0"><TextValue value={row.value} /></dd>
      </div>)}
    </dl>
    {vitals.length > 0 && <div className="mt-3">
      <h3 className="text-base font-semibold text-ink">Sinh hiệu</h3>
      <dl className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {vitals.map(vital => <div key={vital.label} className="min-w-0 rounded-lg bg-slate-50 p-3">
          <dt className="text-sm text-ink-muted">{vital.label}</dt>
          <dd className="mt-1 text-lg font-bold text-ink tabular-nums">{vital.value || '—'} <span className="text-sm font-medium text-ink-muted">{vital.unit}</span></dd>
        </div>)}
      </dl>
    </div>}
    {timeline.length > 0 && <div className="mt-4">
      <h3 className="text-base font-semibold text-ink">Diễn biến lần khám</h3>
      <ol className="mt-2 space-y-2 border-l-2 border-tint-border pl-4">
        {timeline.map((event, index) => <li key={index} className="text-sm leading-6">
          <span className="block text-ink-muted">{formatTimestamp(event.time)}</span>
          <span className="font-medium text-ink">{event.label}</span>
        </li>)}
      </ol>
    </div>}
  </section>;
}

function Allergies({ allergies }: { allergies?: string[] }) {
  const hasItems = allergies !== undefined && allergies.length > 0;
  let box = sideBlock;
  if (hasItems) box = 'rounded-lg border border-amber-200 bg-amber-50 p-4';

  let content: ReactNode = <p className={`mt-2 ${emptyText}`}>Chưa có thông tin dị ứng được cung cấp.</p>;
  if (hasItems) {
    content = <ul className="mt-2 list-disc space-y-1 pl-5 text-base font-medium text-amber-900">
      {allergies.map((item, index) => <li key={index}>{item}</li>)}
    </ul>;
  } else if (allergies) {
    content = <p className={`mt-2 ${emptyText}`}>Danh sách ghi nhận dị ứng trống.</p>;
  }

  return <section className={box}>
    <h2 className={sideTitle}><TriangleAlert aria-hidden="true" className="size-4 shrink-0 text-amber-600" />Dị ứng ghi nhận trong lần khám</h2>
    {content}
  </section>;
}

/** Tab Tổng quan của bệnh nhân. Cơ sở, ngày khám, bác sĩ đã nằm ở header nên không lặp lại ở đây. */
export function PatientEncounterRecord({ encounter, progress, assistant }: {
  encounter: ResultEncounter; progress: ReactNode; assistant?: ReactNode;
}) {
  const record = encounter.record;
  const admitted = formatTimestamp(record?.admittedAt);
  const discharged = formatTimestamp(record?.dischargeDate);
  const followUp = record?.followUp;
  const review = record?.review;

  let followUpContent: ReactNode = <p className={`mt-2 ${emptyText}`}>Chưa có thông tin hẹn tái khám.</p>;
  if (followUp) {
    followUpContent = <>
      <time dateTime={followUp.date} className="mt-2 block text-lg font-bold text-primary">{formatResultDate(followUp.date)}</time>
      {followUp.note && <p className={bodyText}>{followUp.note}</p>}
    </>;
  }

  return <div data-shared-encounter-record className="grid items-start gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
    <div className="min-w-0 space-y-6">
      <DiagnosisSummary record={record} />
      <Examination record={record} />
    </div>
    <div className="min-w-0 space-y-3">
      <section className={sideBlock}>
        <h2 className={sideTitle}><MessageSquareText aria-hidden="true" className="size-4 shrink-0 text-primary" />Lời dặn của bác sĩ</h2>
        <div className="mt-2"><TextValue value={record?.advice} fallback="Chưa có lời dặn được cung cấp." /></div>
      </section>
      <section className={sideBlock}>
        <h2 className={sideTitle}><CalendarCheck2 aria-hidden="true" className="size-4 shrink-0 text-primary" />Lịch tái khám</h2>
        {followUpContent}
      </section>
      <Allergies allergies={record?.allergies} />
      <section className={sideBlock}>{progress}</section>
      {(admitted || discharged) && <dl className={`${sideBlock} space-y-2 text-sm`}>
        {admitted && <div className="flex flex-wrap justify-between gap-x-3"><dt className="text-ink-muted">Thời gian vào</dt><dd className="font-semibold text-ink tabular-nums">{admitted}</dd></div>}
        {discharged && <div className="flex flex-wrap justify-between gap-x-3"><dt className="text-ink-muted">Thời gian ra</dt><dd className="font-semibold text-ink tabular-nums">{discharged}</dd></div>}
      </dl>}
      {review && <section className={sideBlock}>
        <h2 className={sideTitle}>Đánh giá của người bệnh · {review.rating}/5</h2>
        <p className={`mt-2 ${bodyText}`}>{review.comment}</p>
      </section>}
      {assistant}
    </div>
  </div>;
}
