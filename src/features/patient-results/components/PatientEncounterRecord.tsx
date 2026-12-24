import { CalendarCheck2 } from 'lucide-react';
import type { ReactNode } from 'react';
import type { EncounterRecord, ResultEncounter } from '../models/types/patient-results.types';
import { availableEncounterText, formatResultDate, formatResultTime } from '../utils/result-format';

const bodyText = 'wrap-anywhere whitespace-pre-wrap text-sm font-medium text-ink';
const strongText = 'wrap-anywhere text-sm font-semibold text-ink tabular-nums';
const emptyText = 'text-sm font-medium text-ink-muted';
const section = 'p-4 sm:p-6';
const sectionTitle = 'flex items-center gap-2 text-sm font-bold text-ink';
const fieldLabel = 'text-xs font-semibold text-ink-muted';
// Màn hẹp xếp nhãn trên giá trị, từ sm trở lên nhãn và giá trị nằm cùng hàng (cột nhãn 180px).
const fieldRow = 'grid items-baseline gap-1 sm:grid-cols-[11.25rem_minmax(0,1fr)] sm:gap-4';

/** Có dữ liệu thì in màu chữ chính, không có thì in mờ để mắt bỏ qua. */
function TextValue({ value, fallback = 'Chưa ghi nhận' }: { value?: string; fallback?: string }) {
  if (!value) return <p className={emptyText}>{fallback}</p>;
  return <p className={bodyText}>{value}</p>;
}

/** Một dòng nhãn - giá trị. */
function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return <div className={fieldRow}>
    <dt className={fieldLabel}>{label}</dt>
    <dd className="min-w-0">{children}</dd>
  </div>;
}

/** Khối chẩn đoán và kết luận: thứ cần đọc đầu tiên nên được tô nền riêng. */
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
    primaryContent = <ul className="mt-1 space-y-1">
      {primary.map((item, index) => <li key={`${item.code}:${index}`} className="wrap-anywhere text-lg leading-relaxed font-bold text-ink">
        {item.name || item.code}
      </li>)}
    </ul>;
  }

  return <section aria-labelledby="visit-diagnosis" className={`space-y-4 bg-tint/40 ${section}`}>
    <div>
      <h2 id="visit-diagnosis" className="text-xs font-semibold text-primary">Chẩn đoán chính</h2>
      {primaryContent}
    </div>
    <dl className="space-y-3">
      {secondary.length > 0 && <InfoRow label="Chẩn đoán kèm theo">
        <ul className="space-y-1">
          {secondary.map((item, index) => <li key={`${item.code}:${index}`} className={bodyText}>{item.name || item.code}</li>)}
        </ul>
      </InfoRow>}
      <InfoRow label="Kết luận của bác sĩ">
        <TextValue value={conclusion} fallback="Chưa có kết luận." />
      </InfoRow>
    </dl>
  </section>;
}

/** Giờ vào – ra của lần khám. Ra khác ngày vào thì ghi kèm ngày để không đọc nhầm. */
function visitTimes(record?: EncounterRecord): { label: string; value: string } | null {
  if (!record) return null;
  let admitted = '';
  if (record.admittedAt) admitted = formatResultTime(record.admittedAt);
  let discharged = '';
  if (record.dischargeDate) discharged = formatResultTime(record.dischargeDate);
  if (record.admittedAt && record.dischargeDate) {
    const dischargedOn = formatResultDate(record.dischargeDate);
    if (formatResultDate(record.admittedAt) !== dischargedOn) discharged = `${discharged} ${dischargedOn}`;
  }

  if (admitted && discharged) return { label: 'Vào – Ra', value: `${admitted} – ${discharged}` };
  if (admitted) return { label: 'Giờ vào', value: admitted };
  if (discharged) return { label: 'Giờ ra', value: discharged };
  return null;
}

/** Thông tin buổi khám dạng nhãn - giá trị. Bác sĩ, chuyên khoa, lời dặn chưa có thì bỏ hẳn dòng. */
function Examination({ encounter }: { encounter: ResultEncounter }) {
  const record = encounter.record;
  let vitals: NonNullable<EncounterRecord['vitals']> = [];
  let timeline: NonNullable<EncounterRecord['timeline']> = [];
  let advice: string | undefined;
  let reason: string | undefined;
  let symptoms: string | undefined;
  let examination: string | undefined;
  if (record) {
    advice = record.advice;
    reason = record.reason;
    symptoms = record.symptoms;
    examination = record.examination;
    if (record.vitals) vitals = record.vitals;
    if (record.timeline) timeline = record.timeline;
  }

  const doctor = availableEncounterText(encounter.doctorName);
  const specialty = availableEncounterText(encounter.specialty);
  const times = visitTimes(record);

  return <section aria-label="Thông tin thăm khám" className={section}>
    <dl className="space-y-3">
      {doctor && <InfoRow label="Bác sĩ phụ trách"><p className={strongText}>{doctor}</p></InfoRow>}
      {specialty && <InfoRow label="Chuyên khoa"><p className={strongText}>{specialty}</p></InfoRow>}
      {advice && <InfoRow label="Lời dặn"><TextValue value={advice} /></InfoRow>}
      <InfoRow label="Lý do khám"><TextValue value={reason} /></InfoRow>
      <InfoRow label="Triệu chứng"><TextValue value={symptoms} /></InfoRow>
      {examination && <InfoRow label="Ghi nhận thăm khám"><TextValue value={examination} /></InfoRow>}
      {times && <InfoRow label={times.label}><p className={strongText}>{times.value}</p></InfoRow>}
    </dl>
    {vitals.length > 0 && <div className="mt-4">
      <h3 className={sectionTitle}>Sinh hiệu</h3>
      <dl className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {vitals.map(vital => <div key={vital.label} className="min-w-0 rounded-lg bg-slate-50 p-3">
          <dt className={fieldLabel}>{vital.label}</dt>
          <dd className="mt-1 text-lg font-bold text-ink tabular-nums">{vital.value || '—'} <span className="text-sm font-medium text-ink-muted">{vital.unit}</span></dd>
        </div>)}
      </dl>
    </div>}
    {timeline.length > 0 && <div className="mt-4">
      <h3 className={sectionTitle}>Diễn biến lần khám</h3>
      <ol className="mt-2 space-y-2 border-l-2 border-tint-border pl-4">
        {timeline.map((event, index) => <li key={index} className="text-sm leading-6">
          <span className="block text-ink-muted">{formatResultDate(event.time)} · {formatResultTime(event.time)}</span>
          <span className="font-medium text-ink">{event.label}</span>
        </li>)}
      </ol>
    </div>}
  </section>;
}

/** Tab Tổng quan, dùng chung cho bệnh nhân và bác sĩ: chẩn đoán, rồi thông tin buổi khám. */
export function PatientEncounterRecord({ encounter }: { encounter: ResultEncounter }) {
  const record = encounter.record;
  let followUp: EncounterRecord['followUp'];
  let review: EncounterRecord['review'];
  if (record) {
    followUp = record.followUp;
    review = record.review;
  }

  return <div data-shared-encounter-record>
    <DiagnosisSummary record={record} />
    <Examination encounter={encounter} />
    {/* Chỉ hiện khi bác sĩ có hẹn tái khám. */}
    {followUp && <section className={section}>
      <h2 className={sectionTitle}><CalendarCheck2 aria-hidden="true" className="size-4 shrink-0 text-primary" />Lịch tái khám</h2>
      <time dateTime={followUp.date} className="mt-1.5 block text-lg font-bold text-primary">{formatResultDate(followUp.date)}</time>
      {followUp.note && <p className={bodyText}>{followUp.note}</p>}
    </section>}
    {review && <section className={section}>
      <h2 className={sectionTitle}>Đánh giá của người bệnh · {review.rating}/5</h2>
      <p className={`mt-1.5 ${bodyText}`}>{review.comment}</p>
    </section>}
  </div>;
}
