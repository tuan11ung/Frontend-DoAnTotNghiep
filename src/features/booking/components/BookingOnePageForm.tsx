'use client';

import { useId, type FormEvent, type ReactNode } from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import { getGoogleMapsDirectionsHref } from '@/src/shared/lib/google-maps';
import { RequiredMark } from '@/src/shared/components/RequiredMark';
import { RadioButtonGroup } from '@/src/shared/components/RadioButton';
import { PatientProfileDropdown, type PatientProfileChoice } from '@/src/shared/components/PatientProfileDropdown';
import { BUTTON_PRIMARY, FIELD_FOCUS, FIELD_LABEL, FIELD_TEXT, PAGE_TITLE } from '@/src/shared/styles/public-typography';
import { SearchableDropdown, type SearchableDropdownOption } from '@/src/shared/components/SearchableDropdown';
import { FormSelect } from '@/src/shared/components/FormSelect';
import { money } from '@/src/features/patient-payments/payment.types';
import { findRankId, type RankLike } from '../models/booking-rules';
import { doctorQualifications, isDoctorQualification, type DoctorQualification } from '../models/doctor-qualification';
import type { BookingSlotOption } from '../models/types/booking-view.types';
import type { BookingMode } from '../types';
import { BookingSlotGrid } from './BookingSlotGrid';

const fieldTriggerClass = 'h-15 rounded-xl bg-white px-4';
// Kiểu chữ chung cho các dropdown tìm kiếm trong form: chữ chính 600 (ink), chữ phụ 500 (ink-muted).
const dropdownStyle = {
  showShadow: false,
  triggerClassName: fieldTriggerClass,
  valueClassName: 'font-semibold text-ink',
  placeholderClassName: 'font-medium text-ink-muted',
  descriptionClassName: 'text-xs font-medium text-ink-muted',
};
const noticeClass = 'text-sm font-medium text-ink-muted';
// Dùng chung cho khối dropdown và khối lịch/khung giờ để hai khối luôn chia cột giống hệt nhau.
const twoColumnGridClass = 'grid gap-x-10 gap-y-5 *:min-w-0 lg:grid-cols-2';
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
  prices: { ranks: RankLike[]; byRankId: ReadonlyMap<number, number> };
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
  /** 'offline': chỉ ghi "Còn N chỗ" (lễ tân); mặc định 'online' (bệnh nhân). */
  capacityMode?: 'online' | 'offline';
  /** Danh sách khung giờ dài thì cuộn trong khung cao cố định thay vì kéo dài trang. */
  scrollable?: boolean;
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
  /** Tiêu đề trang; mặc định "Đặt lịch khám". */
  title?: string;
  /** true: trang gọi tự vẽ tiêu đề bên ngoài (PageHeader), khung form dùng kiểu card của trang bệnh nhân. */
  hideTitle?: boolean;
  /** Bệnh nhân tự chọn người khám trong danh sách hồ sơ. */
  patient?: PatientField;
  /** Lễ tân: người khám đã chọn từ trước, chỉ hiển thị (thay cho ô chọn người khám). */
  fixedPatient?: ReactNode;
  mode: ModeField;
  /** Không truyền: bỏ ô chọn cơ sở (lễ tân đặt tại cơ sở của mình). */
  hospital?: HospitalField<H>;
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
  title = 'Đặt lịch khám', hideTitle = false, patient, fixedPatient, mode, hospital, specialty, qualification, schedule, slots, reason, submit,
}: BookingOnePageFormProps<H, S>) {
  const missingHintId = useId();
  const saving = submit.saving;

  const hasHospitalField = hospital !== undefined;
  let hospitalList: HospitalField<H>['options'] = [];
  let selectedHospitalId: H | null = null;
  if (hospital) {
    hospitalList = hospital.options;
    selectedHospitalId = hospital.selectedId;
  }
  const selectedHospital = hospitalList.find((item) => item.id === selectedHospitalId);
  // Không có ô chọn cơ sở thì cơ sở đã cố định, chuyên khoa được mở ngay.
  const hospitalReady = !hasHospitalField || Boolean(selectedHospital);
  let directionsHref: string | undefined;
  if (selectedHospital) {
    const href = getGoogleMapsDirectionsHref(selectedHospital.address, selectedHospital.name);
    if (href) {
      directionsHref = href;
    }
  }

  // Dropdown dùng chung nhận value kiểu chuỗi, nên đổi id sang chuỗi rồi tra ngược lại khi chọn.
  const hospitalOptions: SearchableDropdownOption[] = hospitalList.map((item) => ({
    value: String(item.id),
    label: item.name,
    description: item.address,
    searchText: [item.name, item.code, item.address].join(' '),
  }));
  const specialtyOptions: SearchableDropdownOption[] = specialty.options.map((item) => ({
    value: String(item.id),
    label: item.name,
  }));
  let hospitalValue = '';
  if (selectedHospitalId !== null) {
    hospitalValue = String(selectedHospitalId);
  }
  let specialtyValue = '';
  if (specialty.selectedId !== null) {
    specialtyValue = String(specialty.selectedId);
  }

  function handleSelectHospital(value: string) {
    const item = hospitalList.find((option) => String(option.id) === value);
    if (item && hospital) {
      hospital.onSelect(item.id);
    }
  }

  function handleSelectSpecialty(value: string) {
    const item = specialty.options.find((option) => String(option.id) === value);
    if (item) {
      specialty.onSelect(item.id);
    }
  }

  // Chọn được cơ sở y tế ngay, không cần chọn hình thức khám trước
  const hasNoHospital = hasHospitalField && hospitalList.length === 0;

  let specialtyPlaceholder = 'Chọn chuyên khoa';
  if (!hospitalReady) {
    specialtyPlaceholder = 'Chọn cơ sở y tế trước';
  } else if (specialty.loading) {
    specialtyPlaceholder = 'Đang tải chuyên khoa...';
  }
  // 'unknown' là lựa chọn "Không rõ", không tính là chuyên khoa của cơ sở.
  const hasRealSpecialty = specialty.options.some((item) => item.id !== 'unknown');
  const specialtiesSettled = hospitalReady && !specialty.loading && !specialty.error;
  const showNoSpecialtyNotice = specialtiesSettled && !hasRealSpecialty;
  const hasSpecialty = specialty.options.some((item) => item.id === specialty.selectedId);

  let qualificationValue = '';
  // Trình độ bác sĩ chọn được ngay, không cần chọn chuyên khoa trước
  const qualificationPlaceholder = 'Chọn trình độ bác sĩ';
  let showQualificationUnavailable = false;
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

  let slotCapacityMode: 'online' | 'offline' = 'online';
  if (slots.capacityMode) {
    slotCapacityMode = slots.capacityMode;
  }
  let slotGridClass = 'space-y-6';
  if (slots.scrollable) {
    slotGridClass = 'max-h-[28rem] space-y-6 overflow-y-auto overscroll-contain px-1 py-1';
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

  let formClass = 'rounded-2xl border border-slate-200 p-5 sm:p-8 lg:p-10';
  if (hideTitle) {
    formClass = 'rounded-lg border border-slate-300 p-4 shadow-sm sm:p-6';
  }

  return <form onSubmit={submit.onSubmit} aria-busy={saving} className={`space-y-8 bg-white ${formClass}`}>
    {!hideTitle && <h1 className={`${PAGE_TITLE} after:mt-2 after:block after:h-1 after:w-30 after:rounded-full after:bg-danger after:content-['']`}>{title}</h1>}

    {fixedPatient}

    <div className={twoColumnGridClass}>
      {patient && <div>
        <span aria-hidden="true" className={`mb-2 block ${FIELD_LABEL}`}>Người khám<RequiredMark /></span>
        <PatientProfileDropdown label="Người khám" fixedHeight disabled={saving} options={patient.options}
          currentTarget={patient.current} onSelectTarget={(target) => patient.onSelect(target.id)} />
      </div>}

      <RadioButtonGroup label="Hình thức khám" name="booking-mode" required disabled={saving}
        options={modes} value={mode.value} onChange={mode.onSelect} />

      {hasHospitalField && <div className="space-y-2">
        <SearchableDropdown required placement="overlay" labelClassName={FIELD_LABEL} {...dropdownStyle}
          label="Cơ sở y tế"
          options={hospitalOptions}
          value={hospitalValue}
          onChange={handleSelectHospital}
          placeholder="Chọn cơ sở y tế"
          searchPlaceholder="Tìm theo tên, địa chỉ hoặc mã cơ sở"
          emptyMessage="Không tìm thấy cơ sở y tế phù hợp."
          disabled={saving || hasNoHospital}
        />

        {selectedHospital && directionsHref && <a
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-pressed hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            href={directionsHref} target="_blank" rel="noopener noreferrer"
            aria-label={`Chỉ đường đến ${selectedHospital.name} trên Google Maps (mở trong tab mới)`}>
          <MapPin aria-hidden="true" className="size-4" />
          Chỉ đường trên Google Maps
          <ExternalLink aria-hidden="true" className="size-3.5" />
        </a>}

        {hasNoHospital && <p role="status" className={noticeClass}>Chưa có cơ sở y tế có thể đặt khám.</p>}
      </div>}

      <div className="space-y-2">
        <SearchableDropdown key={String(selectedHospitalId)} required placement="overlay" labelClassName={FIELD_LABEL} {...dropdownStyle}
          label="Chuyên khoa"
          options={specialtyOptions}
          value={specialtyValue}
          onChange={handleSelectSpecialty}
          placeholder={specialtyPlaceholder}
          searchPlaceholder="Tìm theo tên chuyên khoa"
          emptyMessage="Không tìm thấy chuyên khoa phù hợp."
          disabled={saving || !hospitalReady || specialty.loading || specialty.options.length === 0}
        />
        {specialty.error && <p role="alert" className="text-sm text-rose-700">{specialty.error}</p>}
        {showNoSpecialtyNotice && <p role="status" className={noticeClass}>Cơ sở chưa có chuyên khoa mở đặt khám.</p>}
      </div>

      {qualification && <div className="space-y-2">
        <div>
          <span aria-hidden="true" className={`mb-2 block ${FIELD_LABEL}`}>Trình độ bác sĩ<RequiredMark /></span>
          <FormSelect label="Trình độ bác sĩ" required className={fieldTriggerClass} value={qualificationValue} disabled={saving}
            onChange={(event) => { if (isDoctorQualification(event.target.value)) qualification.onSelect(event.target.value); }}>
            <option value="" disabled hidden>{qualificationPlaceholder}</option>
            {Object.keys(doctorQualifications).filter(isDoctorQualification).map((value) => {
              const rankId = findRankId(qualification.prices.ranks, value);
              const price = rankId === null ? undefined : qualification.prices.byRankId.get(rankId);
              const label = doctorQualifications[value];
              return <option key={value} value={value}>
                {price === undefined ? label : `${label} - ${money(price)}`}
              </option>;
            })}
          </FormSelect>
        </div>
        {showQualificationUnavailable &&
          <p role="status" className={noticeClass}>Chuyên khoa tại cơ sở này chưa có lịch cho trình độ đã chọn.</p>}
      </div>}
    </div>

    <div className={`items-start ${twoColumnGridClass}`}>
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
        {showSlotGrid && <div className={slotGridClass}>
          <BookingSlotGrid slots={slots.options} selectedSlotId={slots.selectedId} onSlot={slots.onSelect}
            capacityMode={slotCapacityMode} showOpenCount={false} columns="two" />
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
      <span className={`mb-2 block ${FIELD_LABEL}`}>Lý do khám<RequiredMark /></span>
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
