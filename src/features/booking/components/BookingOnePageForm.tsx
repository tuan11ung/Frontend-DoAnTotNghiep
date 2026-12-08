'use client';

import type { FormEvent, ReactNode } from 'react';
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

const selectClass = `h-11 w-full rounded-xl border border-slate-300 bg-white px-4 outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${FIELD_TEXT} ${FIELD_FOCUS}`;
const modes: { value: BookingMode; label: string }[] = [
  { value: 'bhyt', label: 'Khám BHYT' },
  { value: 'demand', label: 'Khám theo yêu cầu' },
];

interface BookingOnePageFormProps<H extends string | number, S extends string | number> {
  profiles: PatientProfileChoice[];
  currentProfile?: PatientProfileChoice;
  onProfile: (id: string) => void;
  mode: BookingMode | null;
  onMode: (mode: BookingMode) => void;
  hospitals: { id: H; name: string; code: string; address?: string }[];
  hospitalId: H | null;
  onHospital: (id: H) => void;
  specialties: { id: S; name: string }[];
  specialtyId: S | null;
  onSpecialty: (id: S) => void;
  specialtiesLoading?: boolean;
  specialtyError?: string;
  /** Chỉ khám theo yêu cầu: chọn trình độ bác sĩ sau chuyên khoa. */
  qualification?: { value: DoctorQualification | null; available: boolean; onSelect: (value: DoctorQualification) => void };
  /** Lý do lịch còn khóa (vd "Chọn cơ sở y tế và chuyên khoa trước"); không có thì lịch đã mở. */
  scheduleLockedMessage?: string;
  calendar: ReactNode;
  date: string;
  slots: BookingSlotOption[];
  selectedSlotId: string | null;
  onSlot: (id: string) => void;
  slotsLoading: boolean;
  slotsError?: string;
  onRetrySlots?: () => void;
  emptySlotsMessage?: string;
  reason: string;
  onReason: (value: string) => void;
  error?: string;
  saving: boolean;
  canSubmit: boolean;
  submitLabel: string;
  savingLabel?: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

/** Đặt lịch khám trên một trang: mục phụ thuộc bị khóa cho tới khi chọn xong mục phía trước. */
export function BookingOnePageForm<H extends string | number, S extends string | number>(props: BookingOnePageFormProps<H, S>) {
  const {
    profiles, currentProfile, onProfile, mode, onMode, hospitals, hospitalId, onHospital, specialties, specialtyId,
    onSpecialty, specialtiesLoading, specialtyError, qualification, scheduleLockedMessage, calendar, date, slots,
    selectedSlotId, onSlot, slotsLoading, slotsError, onRetrySlots, emptySlotsMessage, reason, onReason, error,
    saving, canSubmit, submitLabel, savingLabel = 'Đang gửi...', onSubmit,
  } = props;
  const hospital = hospitals.find((item) => item.id === hospitalId);
  const hasSpecialty = specialties.some((item) => item.id === specialtyId);
  const directionsHref = hospital && getGoogleMapsDirectionsHref(hospital.address, hospital.name);
  const specialtyPlaceholder = !hospital
    ? 'Chọn cơ sở y tế trước'
    : specialtiesLoading ? 'Đang tải chuyên khoa...' : 'Chọn chuyên khoa';

  return <form onSubmit={onSubmit} aria-busy={saving}
    className="space-y-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 lg:p-10">
    <h1 className={PAGE_TITLE}>Đặt lịch khám</h1>

    <div className="grid gap-x-10 gap-y-5 lg:grid-cols-2">
      <div>
        <span aria-hidden="true" className={`mb-2 block ${FIELD_LABEL}`}>Người khám</span>
        <PatientProfileDropdown label="Người khám" disabled={saving} options={profiles}
          currentTarget={currentProfile} onSelectTarget={(target) => onProfile(target.id)} />
      </div>

      <fieldset disabled={saving}>
        <legend className={`mb-2 ${FIELD_LABEL}`}>Hình thức khám <span className="text-rose-600">*</span></legend>
        <div className="flex min-h-11 flex-wrap items-center gap-x-8 gap-y-2">
          {modes.map((item) => <label key={item.value} className={`inline-flex cursor-pointer items-center gap-2 ${FIELD_TEXT}`}>
            <input type="radio" name="booking-mode" value={item.value} checked={mode === item.value}
              onChange={() => onMode(item.value)} className="size-4 accent-primary" />
            {item.label}
          </label>)}
        </div>
      </fieldset>

      <div className="space-y-2">
        <BookingSearchSelect labelClassName={FIELD_LABEL}
          label="Cơ sở y tế"
          options={hospitals}
          selectedId={hospitalId}
          onSelect={onHospital}
          placeholder={mode ? 'Chọn cơ sở y tế' : 'Chọn hình thức khám trước'}
          searchLabel="Tìm theo tên, địa chỉ hoặc mã cơ sở"
          emptyMessage="Không tìm thấy cơ sở y tế phù hợp."
          disabled={saving || !mode || !hospitals.length}
          matchesQuery={matchesHospital}
        />
        {hospital && directionsHref && <a
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-pressed hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          href={directionsHref} target="_blank" rel="noopener noreferrer"
          aria-label={`Chỉ đường đến ${hospital.name} trên Google Maps (mở trong tab mới)`}>
          <MapPin aria-hidden="true" className="size-4" />
          Chỉ đường trên Google Maps
          <ExternalLink aria-hidden="true" className="size-3.5" />
        </a>}
        {mode && !hospitals.length && <p role="status" className="text-sm font-medium text-ink-muted">Chưa có cơ sở y tế có thể đặt khám.</p>}
      </div>

      <div className="space-y-2">
        <BookingSearchSelect key={String(hospitalId)} labelClassName={FIELD_LABEL}
          label="Chuyên khoa"
          options={specialties}
          selectedId={specialtyId}
          onSelect={onSpecialty}
          placeholder={specialtyPlaceholder}
          searchLabel="Tìm theo tên chuyên khoa"
          emptyMessage="Không tìm thấy chuyên khoa phù hợp."
          disabled={saving || !hospital || specialtiesLoading || !specialties.length}
          matchesQuery={(option, query) => matchesBookingQuery(option.name, query)}
        />
        {specialtyError && <p role="alert" className="text-sm text-rose-700">{specialtyError}</p>}
        {hospital && !specialtiesLoading && !specialtyError && !specialties.some((item) => item.id !== 'unknown') &&
          <p role="status" className="text-sm font-medium text-ink-muted">Cơ sở chưa có chuyên khoa mở đặt khám.</p>}
      </div>

      {qualification && <div className="space-y-2">
        <label className="block">
          <span className={`mb-2 block ${FIELD_LABEL}`}>Trình độ bác sĩ</span>
          <select className={selectClass} value={qualification.value ?? ''} disabled={saving || !hasSpecialty}
            onChange={(event) => { if (isDoctorQualification(event.target.value)) qualification.onSelect(event.target.value); }}>
            <option value="" disabled hidden>{hasSpecialty ? 'Chọn trình độ bác sĩ' : 'Chọn chuyên khoa trước'}</option>
            {Object.entries(doctorQualifications).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        {hasSpecialty && qualification.value && !qualification.available &&
          <p role="status" className="text-sm font-medium text-ink-muted">Chuyên khoa tại cơ sở này chưa có lịch cho trình độ đã chọn.</p>}
      </div>}
    </div>

    <div className="grid items-start gap-x-10 gap-y-6 lg:grid-cols-[7fr_5fr]">
      <div className="relative">
        <div className={scheduleLockedMessage ? 'pointer-events-none opacity-40' : undefined} inert={Boolean(scheduleLockedMessage)}>
          {calendar}
        </div>
        {scheduleLockedMessage && <div className="absolute inset-0 flex items-center justify-center p-4">
          <p className="rounded-lg border border-tint-border bg-white px-4 py-2.5 text-center text-sm font-semibold text-ink shadow-sm">
            {scheduleLockedMessage}
          </p>
        </div>}
      </div>

      <div className="space-y-6" aria-live="polite">
        {scheduleLockedMessage
          ? <div aria-hidden="true" className="space-y-3">
            <div className="h-5 w-36 rounded-md bg-slate-100" />
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 6 }, (_, index) => <div key={index} className="h-16 rounded-xl bg-slate-100" />)}
            </div>
          </div>
          : <>
            {date && slotsLoading && <p role="status" className="text-sm font-medium text-ink-muted">Đang tải khung giờ...</p>}
            {slotsError && <p role="alert" className="text-sm text-rose-700">{slotsError}{onRetrySlots && <> <button type="button" className="font-bold" onClick={onRetrySlots}>Thử lại</button></>}</p>}
            {date && !slotsLoading && !slotsError && !slots.length &&
              <p role="status" className="rounded-lg bg-slate-50 p-4 text-sm font-medium text-ink-muted">{emptySlotsMessage ?? 'Ngày này chưa có khung giờ có thể đặt. Vui lòng chọn ngày khác.'}</p>}
            {date && !slotsLoading && !slotsError && <BookingSlotGrid slots={slots} selectedSlotId={selectedSlotId} onSlot={onSlot}
              showOpenCount={false} columns="two" />}
          </>}
      </div>
    </div>

    <label className="block">
      <span className={`mb-2 block ${FIELD_LABEL}`}>Lý do khám <span className="text-rose-600">*</span></span>
      <textarea className={`min-h-28 w-full rounded-xl border border-slate-300 p-3 outline-none focus:ring-4 disabled:opacity-60 ${FIELD_TEXT} ${FIELD_FOCUS}`}
        disabled={saving} maxLength={500} rows={4} required value={reason}
        placeholder="Triệu chứng hoặc vấn đề sức khỏe cần khám" onChange={(event) => onReason(event.target.value)} />
    </label>

    {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

    <div className="flex justify-end">
      <button type="submit" disabled={saving || !canSubmit}
        className={`${BUTTON_PRIMARY} w-full disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:min-w-56`}>
        {saving ? savingLabel : submitLabel}
      </button>
    </div>
  </form>;
}
