'use client';

import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { toBookingSlotOption } from './api/booking-adapters';
import { bookingBackClass } from './components/booking-styles';
import { BookingCalendar } from './components/BookingCalendar';
import { BookingOnePageForm } from './components/BookingOnePageForm';
import { BookingSuccessStep } from './components/BookingSuccessStep';
import { useBooking } from './hooks/useBooking';
import { getMissingBookingFields, getSlotsError } from './models/booking-form';
import { toPatientChoice } from './models/booking-patient';
import type { BookingInitialData, BookingModeHandoff } from './models/types/booking-view.types';
import { ServiceBookingFlow } from './ServiceBookingFlow';
import type { BookingMode } from './types';

export function BookingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  let mode: BookingMode = 'demand';
  if (searchParams.get('mode') === 'bhyt') {
    mode = 'bhyt';
  }
  const [handoff, setHandoff] = useState<{ mode: BookingMode; patientId?: number; data?: BookingInitialData }>();
  let initialPatientId: number | undefined;
  let initialData: BookingInitialData | undefined;
  if (handoff && handoff.mode === mode) {
    initialPatientId = handoff.patientId;
    initialData = handoff.data;
  }

  function switchMode(nextMode: BookingMode, kept: BookingModeHandoff) {
    setHandoff({ mode: nextMode, patientId: kept.patientId, data: kept.data });
    const query = new URLSearchParams({ mode: nextMode });
    // != null: khác cả null lẫn undefined
    if (kept.hospitalId != null) {
      query.set('hospitalId', String(kept.hospitalId));
    }
    // Giữ cả lựa chọn "Không rõ" (unknown), không chỉ id chuyên khoa
    if (kept.specialtyId != null) {
      query.set('specialtyId', String(kept.specialtyId));
    }
    router.replace('/booking?' + query.toString(), { scroll: false });
  }

  // key khác nhau để React tạo lại component, không giữ state của luồng kia
  if (mode === 'bhyt') {
    return <InsuranceBookingFlow key="bhyt" initialPatientId={initialPatientId} initialData={initialData}
      onSwitchMode={(kept) => switchMode('demand', kept)} />;
  }
  return <ServiceBookingFlow key="demand" initialPatientId={initialPatientId} initialData={initialData}
    onSwitchMode={(kept) => switchMode('bhyt', kept)} />;
}

function getScheduleLockedMessage(hasHospital: boolean, hasSpecialty: boolean): string | undefined {
  if (!hasHospital) {
    return 'Chọn cơ sở y tế và chuyên khoa trước';
  }
  if (!hasSpecialty) {
    return 'Chọn chuyên khoa trước';
  }
  return undefined;
}

function InsuranceBookingFlow({ initialPatientId, initialData, onSwitchMode }: {
  initialPatientId?: number;
  initialData?: BookingInitialData;
  onSwitchMode: (kept: BookingModeHandoff) => void;
}) {
  const booking = useBooking(initialPatientId, initialData);
  const {
    bootstrap, patient, hospital, hospitalId, specialtyId, specialtyData, specialtyName,
    date, validDate, selectedSlot, appointment,
  } = booking;

  // Dữ liệu đang giữ có thể còn là của lần chọn trước, chỉ dùng khi khớp với lựa chọn hiện tại.
  const specialtiesMatch = specialtyData.hospitalId === hospitalId;
  const slotsMatch = booking.slotData.key === booking.slotKey;
  let slots = booking.slotData.slots;
  let slotsLoadError = booking.slotData.error;
  if (!slotsMatch) {
    slots = [];
    slotsLoadError = undefined;
  }

  function handleSelectMode(value: BookingMode) {
    if (value === 'bhyt') {
      return;
    }
    const kept: BookingModeHandoff = { hospitalId, specialtyId };
    if (patient) {
      kept.patientId = patient.id;
    }
    // Tải lỗi (vd chưa có hồ sơ) thì để luồng kia tự tải lại
    if (bootstrap.loaded && !bootstrap.error) {
      kept.data = { profiles: bootstrap.profiles, hospitals: bootstrap.hospitals };
    }
    onSwitchMode(kept);
  }

  function handleSelectSlot(id: string) {
    const selected = slots.find((item) => toBookingSlotOption(item).id === id);
    if (selected) {
      booking.selectSlot(selected);
    }
  }

  function renderForm(): ReactNode {
    const scheduleLockedMessage = getScheduleLockedMessage(Boolean(hospital), Boolean(specialtyName));

    let calendar: ReactNode;
    if (hospital && specialtyName) {
      calendar = <BookingCalendar key={`${hospital.id}/${specialtyId}/${booking.availabilityRevision}`}
        hospitalId={hospital.id} specialtyId={booking.bookingSpecialtyId} date={date} minDate={booking.today}
        maxDate={booking.lastDate} onDate={booking.selectDate} dayLabels="today" required />;
    } else {
      calendar = <BookingCalendar disabled hospitalId={0} specialtyId={null} date="" minDate={booking.today}
        maxDate={booking.today} onDate={() => undefined} dayLabels="today" required />;
    }

    const specialtyOptions: { id: number | 'unknown'; name: string }[] = [{ id: 'unknown', name: 'Không rõ' }];
    let specialtyError: string | undefined;
    if (specialtiesMatch) {
      for (const item of specialtyData.specialties) {
        specialtyOptions.push({ id: item.specialtyId, name: item.specialtyName });
      }
      specialtyError = specialtyData.error;
    }

    let currentProfile;
    if (patient) {
      currentProfile = toPatientChoice(patient);
    }

    let selectedSlotId: string | null = null;
    if (selectedSlot) {
      selectedSlotId = toBookingSlotOption(selectedSlot).id;
    }

    let submitLabel = 'Xác nhận đặt lịch';
    if (booking.pendingSpecialty) {
      submitLabel = 'Gửi yêu cầu đặt khám';
    }

    const missingFields = getMissingBookingFields({
      patient: Boolean(patient),
      mode: true,
      hospital: Boolean(hospital),
      specialty: Boolean(specialtyName),
      qualification: true,
      slot: selectedSlot !== null && validDate && !booking.slotsLoading,
      reason: booking.reason.trim() !== '',
    });

    return <BookingOnePageForm<number, number | 'unknown'>
      patient={{ options: bootstrap.profiles.map(toPatientChoice), current: currentProfile, onSelect: booking.selectPatient }}
      mode={{ value: 'bhyt', onSelect: handleSelectMode }}
      hospital={{ options: bootstrap.hospitals, selectedId: hospitalId, onSelect: booking.selectHospital }}
      specialty={{
        options: specialtyOptions,
        selectedId: specialtyId,
        onSelect: booking.selectSpecialty,
        loading: booking.specialtiesLoading,
        error: specialtyError,
      }}
      schedule={{ calendar, lockedMessage: scheduleLockedMessage }}
      slots={{
        date,
        options: slots.map(toBookingSlotOption),
        selectedId: selectedSlotId,
        onSelect: handleSelectSlot,
        loading: booking.slotsLoading,
        error: getSlotsError(date, validDate, slotsLoadError),
      }}
      reason={{ value: booking.reason, onChange: booking.setReason }}
      submit={{
        label: submitLabel,
        saving: booking.saving,
        error: booking.error || undefined,
        missingFields,
        onSubmit: booking.submit,
      }}
    />;
  }

  let content: ReactNode = null;
  if (bootstrap.loaded && !bootstrap.error) {
    if (appointment) {
      let successSpecialtyName = '';
      if (specialtyName) {
        successSpecialtyName = specialtyName;
      }
      content = <BookingSuccessStep appointment={appointment} specialtyName={successSpecialtyName} onReset={booking.reset} />;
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
    bootstrapErrorAction = <button className={bookingBackClass} onClick={booking.retryBootstrap} type="button">Thử lại</button>;
  }

  return <div className="min-h-screen bg-slate-50/60">
    <div className={`${publicContentWidth} py-6 sm:py-8`}>
      {!bootstrap.loaded &&
        <p className="rounded-xl bg-white p-6 text-sm text-slate-500" role="status">Đang tải thông tin đặt khám...</p>}
      {bootstrap.error &&
        <div className="space-y-3 rounded-xl border border-rose-200 bg-white p-6">
          <p role="alert" className="text-sm text-rose-700">{bootstrap.error}</p>
          {bootstrapErrorAction}
        </div>}
      {content}
    </div>
  </div>;
}
