'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import { toBookingSlotOption } from './api/booking-adapters';
import { BookingCalendar } from './components/BookingCalendar';
import { BookingOnePageForm } from './components/BookingOnePageForm';
import { BookingSuccessStep } from './components/BookingSuccessStep';
import { useServiceBooking } from './hooks/useServiceBooking';
import { getMissingBookingFields, getSlotsError } from './models/booking-form';
import { toPatientChoice } from './models/booking-patient';
import type { BookingSlot } from './models/types/appointment-booking.types';
import type { BookingInitialData, BookingModeHandoff } from './models/types/booking-view.types';
import type { BookingMode } from './types';

function getScheduleLockedMessage(
  hasMode: boolean,
  hasHospital: boolean,
  hasSpecialty: boolean,
  hasRank: boolean,
): string | undefined {
  if (!hasMode) {
    return 'Chọn hình thức khám trước';
  }
  if (!hasHospital) {
    return 'Chọn cơ sở y tế và chuyên khoa trước';
  }
  if (!hasSpecialty) {
    return 'Chọn chuyên khoa trước';
  }
  if (!hasRank) {
    return 'Chọn trình độ bác sĩ trước';
  }
  return undefined;
}

export function ServiceBookingFlow({ initialPatientId, initialData, onSwitchMode }: {
  initialPatientId?: number;
  initialData?: BookingInitialData;
  onSwitchMode: (kept: BookingModeHandoff) => void;
}) {
  const booking = useServiceBooking(initialPatientId, initialData);
  const { patient, hospital, mode, slot, appointment, error } = booking;

  function handleSelectMode(value: BookingMode) {
    if (value !== 'bhyt') {
      booking.selectMode(value);
      return;
    }
    const kept: BookingModeHandoff = { hospitalId: booking.hospitalId, specialtyId: booking.specialtyId };
    if (patient) {
      kept.patientId = patient.id;
    }
    if (booking.loaded) {
      kept.data = { profiles: booking.profiles, hospitals: booking.hospitals };
    }
    onSwitchMode(kept);
  }

  function toSlotOption(item: BookingSlot) {
    const option = toBookingSlotOption(item);
    // Chờ phân khoa thì chưa biết phòng nào, không hiển thị số chỗ còn
    if (booking.pendingSpecialty) {
      return { ...option, remainingCapacity: undefined };
    }
    return option;
  }

  function renderForm(): ReactNode {
    const scheduleLockedMessage = getScheduleLockedMessage(
      mode !== null, Boolean(hospital), Boolean(booking.specialtyName), booking.rankId !== null,
    );

    let calendar: ReactNode;
    if (!scheduleLockedMessage && hospital) {
      calendar = <BookingCalendar key={`${booking.hospitalId}/${booking.specialtyId}/${booking.rankId}/${booking.slotRevision}`}
        hospitalId={hospital.id} specialtyId={booking.selectedSpecialty} date={booking.date} minDate={booking.today}
        maxDate={booking.lastDate} loadDates={booking.loadDates} dayLabels="today" required onDate={booking.selectDate} />;
    } else {
      calendar = <BookingCalendar disabled hospitalId={0} specialtyId={null} date="" minDate={booking.today}
        maxDate={booking.today} onDate={() => undefined} dayLabels="today" required />;
    }

    const specialtyOptions: { id: number | 'unknown'; name: string }[] = [{ id: 'unknown', name: 'Không rõ' }];
    for (const item of booking.specialtyList) {
      specialtyOptions.push({ id: item.specialtyId, name: item.name });
    }

    let currentProfile;
    if (patient) {
      currentProfile = toPatientChoice(patient);
    }

    let qualification;
    if (mode === 'demand') {
      qualification = {
        value: booking.qualification,
        available: booking.qualificationAvailable,
        onSelect: booking.selectQualification,
      };
    }

    let selectedSlotId: string | null = null;
    if (slot) {
      selectedSlotId = toBookingSlotOption(slot).id;
    }

    let submitLabel = 'Xác nhận đặt lịch';
    if (booking.pendingSpecialty) {
      submitLabel = 'Gửi yêu cầu đặt khám';
    }

    const missingFields = getMissingBookingFields({
      patient: Boolean(patient),
      mode: mode !== null,
      hospital: Boolean(hospital),
      specialty: Boolean(booking.specialtyName),
      qualification: booking.rankId !== null,
      slot: slot !== null && booking.slotsReady,
      reason: booking.reason.trim() !== '',
    });

    return <BookingOnePageForm<number, number | 'unknown'>
      patient={{ options: booking.profiles.map(toPatientChoice), current: currentProfile, onSelect: booking.selectPatient }}
      mode={{ value: mode, onSelect: handleSelectMode }}
      hospital={{ options: booking.hospitals, selectedId: booking.hospitalId, onSelect: booking.selectHospital }}
      specialty={{
        options: specialtyOptions,
        selectedId: booking.specialtyId,
        onSelect: booking.selectSpecialty,
        loading: booking.specialtiesLoading,
        error: booking.specialtyError,
      }}
      qualification={qualification}
      schedule={{ calendar, lockedMessage: scheduleLockedMessage }}
      slots={{
        date: booking.date,
        options: booking.slots.map(toSlotOption),
        selectedId: selectedSlotId,
        onSelect: booking.selectSlot,
        loading: booking.slotsLoading,
        error: getSlotsError(booking.date, booking.validDate, booking.slotsLoadError),
        onRetry: booking.retrySlots,
        emptyMessage: 'Chưa có lịch phù hợp ngày và trình độ đã chọn. Vui lòng chọn ngày hoặc trình độ khác.',
      }}
      reason={{ value: booking.reason, onChange: booking.setReason }}
      submit={{
        label: submitLabel,
        savingLabel: 'Đang đặt lịch…',
        saving: booking.saving,
        error: error || undefined,
        missingFields,
        onSubmit: booking.submit,
      }}
    />;
  }

  let content: ReactNode = null;
  if (booking.loaded) {
    if (appointment) {
      let successSpecialtyName = '';
      if (booking.specialty) {
        successSpecialtyName = booking.specialty.name;
      }
      content = <BookingSuccessStep service appointment={appointment} specialtyName={successSpecialtyName} onReset={booking.reset} />;
    } else {
      content = renderForm();
    }
  }

  const showLoadError = !booking.loaded && error !== '';
  const showLoading = !booking.loaded && error === '';

  return <main className="min-h-screen bg-slate-50/60">
    <div className={`${publicContentWidth} py-6 sm:py-8`}>
      {showLoadError && <div role="alert" className="rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-700">
        {error} <button type="button" className="ml-3 font-bold" onClick={booking.retryBootstrap}>Thử lại</button>
        <Link href="/patient/login" className="ml-3 underline">Đăng nhập</Link>
      </div>}
      {showLoading && <p role="status" className="rounded-xl bg-white p-6 text-sm text-slate-500">Đang tải thông tin đặt khám…</p>}
      {content}
    </div>
  </main>;
}
