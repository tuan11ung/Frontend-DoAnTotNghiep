'use client';

import { PageHeader } from '@/src/shared/components/layout/PageHeader';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { toBookingSlotOption } from './api/booking-adapters';
import { BUTTON_OUTLINE } from '@/src/shared/styles/public-typography';
import { BookingCalendar } from './components/BookingCalendar';
import { BookingOnePageForm } from './components/BookingOnePageForm';
import { BookingSuccessStep } from './components/BookingSuccessStep';
import { useBookingForm } from './hooks/useBookingForm';
import { useRankPrices } from './hooks/useRankPrices';
import { getMissingBookingFields, getSlotsError } from './models/booking-form';
import { toPatientChoice } from './models/booking-patient';
import type { BookingSlot } from './models/types/appointment-booking.types';

/** Lý do lịch còn khóa; undefined nghĩa là đã chọn đủ và lịch được mở. */
function getScheduleLockedMessage(
  hasMode: boolean,
  hasHospital: boolean,
  hasSpecialty: boolean,
  hasQualification: boolean,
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
  if (!hasQualification) {
    return 'Chọn trình độ bác sĩ trước';
  }
  return undefined;
}

/** Trang đặt khám: một form cho mọi hình thức khám, chọn khám theo yêu cầu thì hiện thêm ô trình độ bác sĩ. */
export function BookingPage() {
  const booking = useBookingForm();
  const rankPrices = useRankPrices(booking.hospitalId);
  const { bootstrap, patient, hospital, slot, appointment, error } = booking;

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
      booking.hasMode, booking.hasHospital, booking.hasSpecialty, booking.hasQualification,
    );

    let calendar: ReactNode;
    if (!scheduleLockedMessage && hospital) {
      calendar = <BookingCalendar key={`${booking.mode}/${hospital.id}/${booking.specialtyId}/${booking.rankId}/${booking.slotRevision}`}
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

    // Ô trình độ bác sĩ chỉ có ở khám theo yêu cầu
    let qualification;
    if (booking.needsQualification) {
      qualification = {
        value: booking.qualification,
        available: booking.qualificationAvailable,
        prices: { ranks: booking.ranks, byRankId: rankPrices },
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

    let emptySlotsMessage: string | undefined;
    if (booking.needsQualification) {
      emptySlotsMessage = 'Chưa có lịch phù hợp ngày và trình độ đã chọn. Vui lòng chọn ngày hoặc trình độ khác.';
    }

    const missingFields = getMissingBookingFields({
      patient: Boolean(patient),
      mode: booking.hasMode,
      hospital: booking.hasHospital,
      specialty: booking.hasSpecialty,
      qualification: booking.hasQualification,
      slot: slot !== null && booking.slotsReady,
      reason: booking.reason.trim() !== '',
    });

    return <BookingOnePageForm<number, number | 'unknown'>
      hideTitle
      patient={{ options: bootstrap.profiles.map(toPatientChoice), current: currentProfile, onSelect: booking.selectPatient }}
      mode={{ value: booking.mode, onSelect: booking.selectMode }}
      hospital={{ options: bootstrap.hospitals, selectedId: booking.hospitalId, onSelect: booking.selectHospital }}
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
        emptyMessage: emptySlotsMessage,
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
  if (bootstrap.loaded && !bootstrap.error) {
    if (appointment) {
      let successSpecialtyName = '';
      if (booking.hasSpecialty && !booking.pendingSpecialty && booking.specialtyName) {
        successSpecialtyName = booking.specialtyName;
      }
      content = <BookingSuccessStep service={!booking.insurance} appointment={appointment}
        specialtyName={successSpecialtyName} onReset={booking.reset} />;
    } else {
      content = renderForm();
    }
  }

  let bootstrapErrorAction: ReactNode;
  if (bootstrap.auth) {
    bootstrapErrorAction = <Link className="inline-block font-bold text-primary" href="/patient/login">
      Đăng nhập tài khoản bệnh nhân
    </Link>;
  } else {
    bootstrapErrorAction = <button className={BUTTON_OUTLINE} onClick={booking.retryBootstrap} type="button">Thử lại</button>;
  }

  return <div className="min-h-screen bg-slate-50">
    {/* Màn đặt thành công có tiêu đề riêng nên không vẽ tiêu đề trang. */}
    {!appointment && <PageHeader tone="plain" accent title="Đặt lịch khám" />}
    <div className={`${publicContentWidth} py-6 sm:py-8`}>
      {!bootstrap.loaded &&
        <p className="rounded-xl bg-white p-6 text-sm text-ink-muted" role="status">Đang tải thông tin đặt khám...</p>}
      {bootstrap.error &&
        <div className="space-y-3 rounded-xl border border-rose-200 bg-white p-6">
          <p role="alert" className="text-sm text-rose-700">{bootstrap.error}</p>
          {bootstrapErrorAction}
        </div>}
      {content}
    </div>
  </div>;
}
