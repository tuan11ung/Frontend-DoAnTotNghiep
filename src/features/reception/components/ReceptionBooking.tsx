'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { BookingCalendar } from '@/src/features/booking/components/BookingCalendar';
import { BookingOnePageForm } from '@/src/features/booking/components/BookingOnePageForm';
import { getMissingBookingFields } from '@/src/features/booking/models/booking-form';
import type { ReceptionPatient } from '../api/reception-api';
import { useReceptionBookingForm } from '../hooks/useReceptionBookingForm';
import { PatientReadonlyCard } from './PatientReadonlyCard';
import { ResetPatientTemporaryPassword } from './ResetPatientTemporaryPassword';

/** Lý do lịch còn khóa; undefined nghĩa là đã chọn đủ và lịch được mở. */
function getScheduleLockedMessage(hasMode: boolean, hasSpecialty: boolean, hasQualification: boolean): string | undefined {
  if (!hasMode) {
    return 'Chọn hình thức khám trước';
  }
  if (!hasSpecialty) {
    return 'Chọn chuyên khoa trước';
  }
  if (!hasQualification) {
    return 'Chọn trình độ bác sĩ trước';
  }
  return undefined;
}

/** Dòng lỗi kèm nút tải lại, đặt phía trên form. */
function RetryAlert({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <p role="alert" className="text-sm text-rose-700">
    {message}{' '}
    <button type="button" className="font-bold underline" onClick={onRetry}>Thử lại</button>
  </p>;
}

/** Đăng ký khám tại quầy: một trang duy nhất, giống trang đặt khám của bệnh nhân nhưng người khám và cơ sở đã cố định. */
export function ReceptionBooking({ patient, visible, onBusyChange, onBooked }: {
  patient: ReceptionPatient; visible: boolean; onBusyChange?: (busy: boolean) => void; onBooked: (patientName: string, appointmentCode: string) => void;
}) {
  const panelRef = useRef<HTMLElement>(null);
  const booking = useReceptionBookingForm({ patient, visible, onBusyChange, onBooked });

  // Mở lại form thì đưa focus vào vùng đăng ký để bàn phím dùng được ngay.
  useEffect(() => {
    if (visible && panelRef.current) {
      panelRef.current.focus({ preventScroll: true });
    }
  }, [visible]);

  const lockedMessage = getScheduleLockedMessage(booking.hasMode, booking.hasSpecialty, booking.hasQualification);

  let calendar: ReactNode;
  if (!lockedMessage && booking.bookingWindowLoaded && booking.specialtyId !== null) {
    calendar = <BookingCalendar key={`${booking.mode}/${booking.specialtyId}/${booking.qualification}`}
      hospitalId={booking.hospitalId} specialtyId={booking.specialtyId} date={booking.date}
      minDate={booking.today} maxDate={booking.latestDate} loadDates={booking.loadDates}
      dayLabels="today" required onDate={booking.selectDate} />;
  } else {
    calendar = <BookingCalendar disabled hospitalId={0} specialtyId={null} date="" minDate={booking.today}
      maxDate={booking.today} onDate={() => undefined} dayLabels="today" required />;
  }

  const specialtyOptions: { id: number; name: string }[] = [];
  if (booking.specialties !== null) {
    for (const item of booking.specialties) {
      specialtyOptions.push({ id: item.id, name: item.name });
    }
  }
  const specialtiesLoading = booking.specialties === null && booking.specialtyError === '';

  // Ô trình độ bác sĩ chỉ có ở khám theo yêu cầu
  let qualification;
  if (booking.needsQualification) {
    qualification = {
      value: booking.qualification,
      available: booking.qualificationAvailable,
      prices: { ranks: booking.ranks, byRankId: booking.rankPrices },
      onSelect: booking.selectQualification,
    };
  }

  let selectedSlotId: string | null = null;
  if (booking.choice) {
    selectedSlotId = booking.choice.id;
  }

  const missingFields = getMissingBookingFields({
    patient: true,
    mode: booking.hasMode,
    hospital: true,
    specialty: booking.hasSpecialty,
    qualification: booking.hasQualification,
    slot: booking.choice !== undefined,
    reason: booking.reason.trim() !== '',
  });

  function handleSubmit(event: { preventDefault: () => void }) {
    event.preventDefault();
    void booking.submit();
  }

  return <section hidden={!visible} ref={panelRef} tabIndex={-1} aria-label="Đăng ký khám trực tiếp" className="min-w-0 space-y-4 outline-none">
    {booking.specialtyError !== '' && <RetryAlert message={booking.specialtyError} onRetry={booking.retrySpecialties} />}
    {booking.rankError !== '' && <RetryAlert message={booking.rankError} onRetry={booking.retryRanks} />}
    {visible && <ResetPatientTemporaryPassword key={patient.id} patient={patient} />}
    <BookingOnePageForm<number, number>
      title="Đăng ký khám trực tiếp"
      fixedPatient={<PatientReadonlyCard patient={patient} />}
      mode={{ value: booking.mode, onSelect: booking.selectMode }}
      specialty={{
        options: specialtyOptions,
        selectedId: booking.specialtyId,
        onSelect: booking.selectSpecialty,
        loading: specialtiesLoading,
      }}
      qualification={qualification}
      schedule={{ calendar, lockedMessage }}
      slots={{
        date: booking.date,
        options: booking.slotOptions,
        selectedId: selectedSlotId,
        onSelect: booking.selectSlot,
        loading: booking.slotsLoading,
        error: booking.slotsError,
        onRetry: booking.retrySlots,
        capacityMode: 'offline',
        scrollable: true,
      }}
      reason={{ value: booking.reason, onChange: booking.setReason }}
      submit={{
        label: 'Đăng ký khám',
        savingLabel: 'Đang đăng ký…',
        saving: booking.busy,
        error: booking.error || undefined,
        missingFields,
        onSubmit: handleSubmit,
      }}
    />
  </section>;
}
