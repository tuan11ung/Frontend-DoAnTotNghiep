'use client';

import { useId, type FormEvent, type ReactNode } from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import { getGoogleMapsDirectionsHref } from '@/src/shared/lib/google-maps';
import { PatientProfileDropdown, type PatientProfileChoice } from '@/src/shared/components/PatientProfileDropdown';
import { BUTTON_PRIMARY, FIELD_FOCUS, FIELD_LABEL, FIELD_TEXT, PAGE_TITLE } from '@/src/shared/styles/public-typography';
import { BookingSearchSelect } from '../workflow/BookingSearchSelect';
import { matchesBookingQuery, matchesHospital } from '../workflow/hospital-search';
import { doctorQualifications, isDoctorQualification, type DoctorQualification } from '../models/doctor-qualification';
import type { BookingSlotOption } from '../models/types/booking-view.types';
import type { BookingMode } from '../types';
import { BookingSlotGrid } from './BookingSlotGrid';

const selectClass = `h-15 w-full rounded-xl border border-slate-300 bg-white px-4 outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${FIELD_TEXT} ${FIELD_FOCUS}`;
const noticeClass = 'text-sm font-medium text-ink-muted';
const modes: { value: BookingMode; label: string }[] = [
  { value: 'bhyt', label: 'Khám BHYT' },
  { value: 'demand', label: 'Khám theo yêu cầu' },
];

// Mỗi nhóm prop dưới đây tương đương một DTO cho một khu vực của form.

interface PatientField {
  options: PatientProfileChoice[];
  current?: PatientProfileChoice;
  onSelect: (id: string) => void;
}

interface ModeField {
  value: BookingMode | null;
  onSelect: (mode: BookingMode) => void;
}

interface HospitalField<H> {
  options: { id: H; name: string; code: string; address?: string }[];
  selectedId: H | null;
  onSelect: (id: H) => void;
}

interface SpecialtyField<S> {
  options: { id: S; name: string }[];
  selectedId: S | null;
  onSelect: (id: S) => void;
  loading: boolean;
  error?: string;
}

interface QualificationField {
  value: DoctorQualification | null;
  available: boolean;
  onSelect: (value: DoctorQualification) => void;
}

interface ScheduleSection {
  calendar: ReactNode;
  /** Lý do lịch còn khóa (vd "Chọn cơ sở y tế và chuyên khoa trước"); không có thì lịch đã mở. */
  lockedMessage?: string;
}

interface SlotSection {
  date: string;
  options: BookingSlotOption[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  loading: boolean;
  error?: string;
  onRetry?: () => void;
  emptyMessage?: string;
}

interface ReasonField {
  value: string;
  onChange: (value: string) => void;
}

interface SubmitSection {
  label: string;
  savingLabel?: string;
  /** Đang gửi: khóa toàn bộ ô nhập. */
  saving: boolean;
  error?: string;
  /** Tên các mục còn thiếu; còn mục nào thì nút gửi bị khóa. */
  missingFields: string[];
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

interface BookingOnePageFormProps<H extends string | number, S extends string | number> {
  patient: PatientField;
  mode: ModeField;
  hospital: HospitalField<H>;
  specialty: SpecialtyField<S>;
  /** Chỉ khám theo yêu cầu: chọn trình độ bác sĩ sau chuyên khoa. */
  qualification?: QualificationField;
  schedule: ScheduleSection;
  slots: SlotSection;
  reason: ReasonField;
  submit: SubmitSection;
}

/** Đặt lịch khám trên một trang: mục phụ thuộc bị khóa cho tới khi chọn xong mục phía trước. */
export function BookingOnePageForm<H extends string | number, S extends string | number>({
  patient, mode, hospital, specialty, qualification, schedule, slots, reason, submit,
}: BookingOnePageFormProps<H, S>) {
  const missingHintId = useId();
  const saving = submit.saving;

  const selectedHospital = hospital.options.find((item) => item.id === hospital.selectedId);
  let directionsHref: string | undefined;
  if (selectedHospital) {
    const href = getGoogleMapsDirectionsHref(selectedHospital.address, selectedHospital.name);
    if (href) {
      directionsHref = href;
    }
  }

  let hospitalPlaceholder = 'Chọn cơ sở y tế';
  if (!mode.value) {
    hospitalPlaceholder = 'Chọn hình thức khám trước';
  }
  const showNoHospitalNotice = mode.value !== null && hospital.options.length === 0;

  let specialtyPlaceholder = 'Chọn chuyên khoa';
  if (!selectedHospital) {
    specialtyPlaceholder = 'Chọn cơ sở y tế trước';
  } else if (specialty.loading) {
    specialtyPlaceholder = 'Đang tải chuyên khoa...';
  }
  // 'unknown' là lựa chọn "Không rõ", không tính là chuyên khoa của cơ sở.
  const hasRealSpecialty = specialty.options.some((item) => item.id !== 'unknown');
  const specialtiesSettled = Boolean(selectedHospital) && !specialty.loading && !specialty.error;
  const showNoSpecialtyNotice = specialtiesSettled && !hasRealSpecialty;
  const hasSpecialty = specialty.options.some((item) => item.id === specialty.selectedId);

  let qualificationValue = '';
  let qualificationPlaceholder = 'Chọn chuyên khoa trước';
  let showQualificationUnavailable = false;
  if (hasSpecialty) {
    qualificationPlaceholder = 'Chọn trình độ bác sĩ';
  }
  if (qualification && qualification.value) {
    qualificationValue = qualification.value;
    showQualificationUnavailable = hasSpecialty && !qualification.available;
  }

  const locked = Boolean(schedule.lockedMessage);
  let calendarClass: string | undefined;
  if (locked) {
    calendarClass = 'pointer-events-none opacity-40';
  }

  const dateChosen = !locked && slots.date !== '';
  const showSlotsError = !locked && Boolean(slots.error);
  const showSlotsLoading = dateChosen && slots.loading;
  const showSlotGrid = dateChosen && !slots.loading && !slots.error;
  const showEmptySlots = showSlotGrid && slots.options.length === 0;
  let emptySlotsMessage = 'Ngày này chưa có khung giờ có thể đặt. Vui lòng chọn ngày khác.';
  if (slots.emptyMessage) {
    emptySlotsMessage = slots.emptyMessage;
  }

  const showMissingHint = !saving && submit.missingFields.length > 0;
  let submitDescribedBy: string | undefined;
  if (showMissingHint) {
    submitDescribedBy = missingHintId;
  }
  let submitText = submit.label;
  if (saving) {
    submitText = 'Đang gửi...';
    if (submit.savingLabel) {
      submitText = submit.savingLabel;
    }
  }

  return <form onSubmit={submit.onSubmit} aria-busy={saving}
    className="space-y-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 lg:p-10">
    <h1 className={PAGE_TITLE}>Đặt lịch khám</h1>

    <div className="grid gap-x-10 gap-y-5 *:min-w-0 lg:grid-cols-2">
      <div>
        <span aria-hidden="true" className={`mb-2 block ${FIELD_LABEL}`}>Người khám</span>
        <PatientProfileDropdown label="Người khám" fixedHeight disabled={saving} options={patient.options}
          currentTarget={patient.current} onSelectTarget={(target) => patient.onSelect(target.id)} />
      </div>

      <fieldset disabled={saving}>
        <legend className={`mb-2 ${FIELD_LABEL}`}>Hình thức khám <span className="text-rose-600">*</span></legend>
        <div className="flex min-h-15 flex-wrap items-center gap-x-8 gap-y-2">
          {modes.map((item) => <label key={item.value} className={`inline-flex cursor-pointer items-center gap-2 ${FIELD_TEXT}`}>
            <input type="radio" name="booking-mode" value={item.value} checked={mode.value === item.value}
              onChange={() => mode.onSelect(item.value)} className="size-4 accent-primary" />
            {item.label}
          </label>)}
        </div>
      </fieldset>

      <div className="space-y-2">
        <BookingSearchSelect labelClassName={FIELD_LABEL} fixedHeight
          label="Cơ sở y tế"
          options={hospital.options}
          selectedId={hospital.selectedId}
          onSelect={hospital.onSelect}
          placeholder={hospitalPlaceholder}
          searchLabel="Tìm theo tên, địa chỉ hoặc mã cơ sở"
          emptyMessage="Không tìm thấy cơ sở y tế phù hợp."
          disabled={saving || !mode.value || hospital.options.length === 0}
          matchesQuery={matchesHospital}
        />
        {selectedHospital && directionsHref && <a
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-pressed hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          href={directionsHref} target="_blank" rel="noopener noreferrer"
          aria-label={`Chỉ đường đến ${selectedHospital.name} trên Google Maps (mở trong tab mới)`}>
          <MapPin aria-hidden="true" className="size-4" />
          Chỉ đường trên Google Maps
          <ExternalLink aria-hidden="true" className="size-3.5" />
        </a>}
        {showNoHospitalNotice && <p role="status" className={noticeClass}>Chưa có cơ sở y tế có thể đặt khám.</p>}
      </div>

      <div className="space-y-2">
        <BookingSearchSelect key={String(hospital.selectedId)} labelClassName={FIELD_LABEL} fixedHeight
          label="Chuyên khoa"
          options={specialty.options}
          selectedId={specialty.selectedId}
          onSelect={specialty.onSelect}
          placeholder={specialtyPlaceholder}
          searchLabel="Tìm theo tên chuyên khoa"
          emptyMessage="Không tìm thấy chuyên khoa phù hợp."
          disabled={saving || !selectedHospital || specialty.loading || specialty.options.length === 0}
          matchesQuery={(option, query) => matchesBookingQuery(option.name, query)}
        />
        {specialty.error && <p role="alert" className="text-sm text-rose-700">{specialty.error}</p>}
        {showNoSpecialtyNotice && <p role="status" className={noticeClass}>Cơ sở chưa có chuyên khoa mở đặt khám.</p>}
      </div>

      {qualification && <div className="space-y-2">
        <label className="block">
          <span className={`mb-2 block ${FIELD_LABEL}`}>Trình độ bác sĩ</span>
          <select className={selectClass} value={qualificationValue} disabled={saving || !hasSpecialty}
            onChange={(event) => { if (isDoctorQualification(event.target.value)) qualification.onSelect(event.target.value); }}>
            <option value="" disabled hidden>{qualificationPlaceholder}</option>
            {Object.entries(doctorQualifications).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        {showQualificationUnavailable &&
          <p role="status" className={noticeClass}>Chuyên khoa tại cơ sở này chưa có lịch cho trình độ đã chọn.</p>}
      </div>}
    </div>

    <div className="grid items-start gap-x-10 gap-y-6 lg:grid-cols-[7fr_5fr]">
      <div className="relative">
        <div className={calendarClass} inert={locked}>
          {schedule.calendar}
        </div>
        {locked && <div className="absolute inset-0 flex items-center justify-center p-4">
          <p className="rounded-lg border border-tint-border bg-white px-4 py-2.5 text-center text-sm font-semibold text-ink shadow-sm">
            {schedule.lockedMessage}
          </p>
        </div>}
      </div>

      <div>
        {/* Vùng thông báo cho trình đọc màn hình: chỉ chứa dòng trạng thái, không bọc lưới khung giờ. */}
        <div role="status">
          {showSlotsLoading && <p className={noticeClass}>Đang tải khung giờ...</p>}
          {showEmptySlots && <p className={`rounded-lg bg-slate-50 p-4 ${noticeClass}`}>{emptySlotsMessage}</p>}
        </div>
        {showSlotsError && <p role="alert" className="text-sm text-rose-700">
          {slots.error}
          {slots.onRetry && <> <button type="button" className="font-bold" onClick={slots.onRetry}>Thử lại</button></>}
        </p>}
        {showSlotGrid && <div className="space-y-6">
          <BookingSlotGrid slots={slots.options} selectedSlotId={slots.selectedId} onSlot={slots.onSelect}
            showOpenCount={false} columns="two" />
        </div>}
        {locked && <div aria-hidden="true" className="space-y-3">
          <div className="h-5 w-36 rounded-md bg-slate-100" />
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }, (_, index) => <div key={index} className="h-16 rounded-xl bg-slate-100" />)}
          </div>
        </div>}
      </div>
    </div>

    <label className="block">
      <span className={`mb-2 block ${FIELD_LABEL}`}>Lý do khám <span className="text-rose-600">*</span></span>
      <textarea className={`min-h-28 w-full rounded-xl border border-slate-300 p-3 outline-none focus:ring-4 disabled:opacity-60 ${FIELD_TEXT} ${FIELD_FOCUS}`}
        disabled={saving} maxLength={500} rows={4} required value={reason.value}
        placeholder="Triệu chứng hoặc vấn đề sức khỏe cần khám" onChange={(event) => reason.onChange(event.target.value)} />
    </label>

    {submit.error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{submit.error}</p>}

    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
      {showMissingHint && <p id={missingHintId} className={`sm:mr-auto ${noticeClass}`}>
        Còn thiếu: {submit.missingFields.join(', ')}.
      </p>}
      <button type="submit" disabled={saving || submit.missingFields.length > 0} aria-describedby={submitDescribedBy}
        className={`${BUTTON_PRIMARY} w-full shrink-0 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:min-w-56`}>
        {submitText}
      </button>
    </div>
  </form>;
}
