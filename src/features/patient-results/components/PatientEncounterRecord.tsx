import { CalendarCheck2 } from 'lucide-react';
import type { ReactNode } from 'react';
import type { EncounterRecord, ResultEncounter } from '../models/types/patient-results.types';
import { availableEncounterText, formatResultDate, formatResultTime } from '../utils/result-format';

const bodyText = 'wrap-anywhere whitespace-pre-wrap text-base leading-6 font-medium text-ink';
const emptyText = 'text-base leading-6 font-medium text-ink-muted';
const section = 'px-4 py-4 sm:px-6';
const sectionTitle = 'flex items-center gap-2 text-base font-bold text-ink';
const fieldLabel = 'text-sm font-semibold text-ink-muted';
// Màn hẹp xếp nhãn trên giá trị, từ sm trở lên nhãn và giá trị nằm cùng hàng.
const fieldRow = 'grid gap-x-4 sm:grid-cols-[9.5rem_minmax(0,1fr)]';

/** Có dữ liệu thì in màu chữ chính, không có thì in mờ để mắt bỏ qua. */
function TextValue({ value, fallback = 'Chưa ghi nhận' }: { value?: string; fallback?: string }) {
  if (!value) return <p className={emptyText}>{fallback}</p>;
  return <p className={bodyText}>{value}</p>;
}

/** Khối chẩn đoán: thứ người bệnh cần đọc đầu tiên nên được tô nền riêng. */
function DiagnosisSummary({ record }: { record?: EncounterRecord }) {
  let primary: NonNullable<EncounterRecord['diagnoses']> = [];
  let secondary: NonNullable<EncounterRecord['diagnoses']> = [];
  let conclusion: string | undefined;
  let advice: string | undefined;
  if (record) {
    conclusion = record.conclusion;
    advice = record.advice;
    if (record.diagnoses) {
      primary = record.diagnoses.filter(item => item.primary);
      secondary = record.diagnoses.filter(item => !item.primary);
    }
  }

  let primaryContent: ReactNode = <p className={`mt-1 ${emptyText}`}>Chưa có chẩn đoán chính được cung cấp.</p>;
  if (primary.length > 0) {
    primaryContent = <ul className="mt-1.5 space-y-1.5">
      {primary.map((item, index) => <li key={`${item.code}:${index}`}>
        <span className="wrap-anywhere text-xl leading-7 font-bold text-ink">{item.name || item.code}</span>
      </li>)}
    </ul>;
  }

  return <section aria-labelledby="visit-diagnosis" className={`bg-tint/60 ${section}`}>
    <h2 id="visit-diagnosis" className="text-sm font-bold text-primary">Chẩn đoán chính</h2>
    {primaryContent}
    {secondary.length > 0 && <div className="mt-3">
      <h3 className={fieldLabel}>Chẩn đoán kèm theo</h3>
      <ul className="mt-1 space-y-1">
        {secondary.map((item, index) => <li key={`${item.code}:${index}`} className={bodyText}>
          {item.name || item.code}
        </li>)}
      </ul>
    </div>}
    {/* Kết luận và lời dặn đều là lời bác sĩ nên đứng chung một khối, ngay dưới chẩn đoán. */}
    <div className="mt-3 grid gap-x-8 gap-y-3 border-t border-tint-border pt-3 sm:grid-cols-2">
      <div className="min-w-0">
        <h3 className={`mb-1 ${fieldLabel}`}>Kết luận của bác sĩ</h3>
        <TextValue value={conclusion} fallback="Chưa có kết luận." />
      </div>
      <div className="min-w-0">
        <h3 className={`mb-1 ${fieldLabel}`}>Lời dặn</h3>
        <TextValue value={advice} fallback="Chưa có lời dặn." />
      </div>
    </div>
  </section>;
}

/** Dị ứng là thông tin an toàn nên luôn hiện, kể cả khi trống; chỉ tô vàng khi thực sự có dị ứng. */
function AllergyRow({ allergies }: { allergies?: string[] }) {
  let rowStyle = fieldRow;
  let content: ReactNode = <dd className={emptyText}>Chưa có thông tin</dd>;
  if (allergies !== undefined && allergies.length > 0) {
    rowStyle = `${fieldRow} -mx-2 rounded-md bg-amber-50 px-2 py-1`;
    content = <dd className="wrap-anywhere text-base leading-6 font-bold text-amber-900">{allergies.join(', ')}</dd>;
  } else if (allergies) {
    content = <dd className={emptyText}>Danh sách ghi nhận dị ứng trống.</dd>;
  }

  return <div className={rowStyle}>
    <dt className={`leading-6 ${fieldLabel}`}>Dị ứng</dt>
    {content}
  </div>;
}

/** Thông tin buổi khám dạng nhãn - giá trị. Bác sĩ, chuyên khoa chưa có thì bỏ hẳn dòng. */
function Examination({ encounter, showAllergyRow }: { encounter: ResultEncounter; showAllergyRow: boolean }) {
  const record = encounter.record;
  let vitals: NonNullable<EncounterRecord['vitals']> = [];
  let timeline: NonNullable<EncounterRecord['timeline']> = [];
  if (record && record.vitals) vitals = record.vitals;
  if (record && record.timeline) timeline = record.timeline;

  const rows: { label: string; value?: string }[] = [];
  const doctor = availableEncounterText(encounter.doctorName);
  if (doctor) rows.push({ label: 'Bác sĩ phụ trách', value: doctor });
  const specialty = availableEncounterText(encounter.specialty);
  if (specialty) rows.push({ label: 'Chuyên khoa', value: specialty });
  rows.push({ label: 'Lý do khám', value: record?.reason });
  rows.push({ label: 'Triệu chứng', value: record?.symptoms });
  // Ghi nhận thăm khám trống thì bỏ cả dòng; dị ứng vẫn luôn hiện vì liên quan an toàn.
  if (record && record.examination) rows.push({ label: 'Ghi nhận thăm khám', value: record.examination });

  return <section aria-labelledby="visit-examination" className={section}>
    <h2 id="visit-examination" className={`mb-2 ${sectionTitle}`}>Thông tin thăm khám</h2>
    <dl className="space-y-2">
      {rows.map(row => <div key={row.label} className={fieldRow}>
        <dt className={`leading-6 ${fieldLabel}`}>{row.label}</dt>
        <dd><TextValue value={row.value} /></dd>
      </div>)}
      {showAllergyRow && <AllergyRow allergies={record?.allergies} />}
    </dl>
    {vitals.length > 0 && <div className="mt-4">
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
          <span className="block text-ink-muted">{formatResultDate(event.time)} · {formatResultTime(event.time)}</span>
          <span className="font-medium text-ink">{event.label}</span>
        </li>)}
      </ol>
    </div>}
  </section>;
}

/** Tab Tổng quan của bệnh nhân: một cột, đọc từ trên xuống. Cơ sở, ngày và giờ khám đã nằm ở header. */
export function PatientEncounterRecord({ encounter, progress, showAllergyRow = true }: {
  encounter: ResultEncounter; progress: ReactNode;
  /** Màn bác sĩ tắt dòng này vì đã có khung cảnh báo dị ứng riêng ở đầu trang. */
  showAllergyRow?: boolean;
}) {
  const record = encounter.record;
  const followUp = record?.followUp;
  const review = record?.review;

  return <div data-shared-encounter-record className="divide-y divide-slate-200">
    <DiagnosisSummary record={record} />
    {/* Chỉ hiện khi bác sĩ có hẹn tái khám. */}
    {followUp && <section className={section}>
      <h2 className={sectionTitle}><CalendarCheck2 aria-hidden="true" className="size-4 shrink-0 text-primary" />Lịch tái khám</h2>
      <time dateTime={followUp.date} className="mt-1.5 block text-lg font-bold text-primary">{formatResultDate(followUp.date)}</time>
      {followUp.note && <p className={bodyText}>{followUp.note}</p>}
    </section>}
    <section className={section}>{progress}</section>
    <Examination encounter={encounter} showAllergyRow={showAllergyRow} />
    {review && <section className={section}>
      <h2 className={sectionTitle}>Đánh giá của người bệnh · {review.rating}/5</h2>
      <p className={`mt-1.5 ${bodyText}`}>{review.comment}</p>
    </section>}
  </div>;
}
