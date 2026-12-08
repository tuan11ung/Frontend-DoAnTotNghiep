'use client';

import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import Link from 'next/link';
import {useRouter, useSearchParams} from 'next/navigation';
import {useState} from 'react';
import {toBookingTarget} from './models/booking-patient';
import {bookingBackClass} from './components/booking-styles';
import {BookingCalendar} from './components/BookingCalendar';
import {BookingOnePageForm} from './components/BookingOnePageForm';
import {toPatientChoice} from './components/booking-patient-choice';
import {ServiceBookingFlow} from './ServiceBookingFlow';
import { BookingSuccessStep } from './components/BookingSuccessStep';
import { toBookingSlotOption } from './api/booking-adapters';
import {useBooking} from './hooks/useBooking';
import type {BookingMode} from './types';

/** Lựa chọn giữ lại khi đổi hình thức khám (hai hình thức là hai luồng riêng). */
export interface BookingModeHandoff {
    patientId?: number;
    hospitalId?: number | null;
    specialtyId?: number | 'unknown' | null;
}

export function BookingPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const mode = searchParams.get('mode') === 'bhyt' ? 'bhyt' : 'demand';
    const [handoff, setHandoff] = useState<{ mode: BookingMode; patientId?: number }>();
    const initialPatientId = handoff?.mode === mode ? handoff.patientId : undefined;

    const switchMode = (nextMode: BookingMode, kept: BookingModeHandoff) => {
        setHandoff({mode: nextMode, patientId: kept.patientId});
        const query = new URLSearchParams({mode: nextMode});
        if (kept.hospitalId != null) query.set('hospitalId', String(kept.hospitalId));
        if (typeof kept.specialtyId === 'number') query.set('specialtyId', String(kept.specialtyId));
        router.replace('/booking?' + query.toString());
    };

    return mode === 'bhyt'
        ? <BookingFlow key="bhyt" initialPatientId={initialPatientId}
                           onSwitchMode={(kept) => switchMode('demand', kept)}/>
        : <ServiceBookingFlow key="demand" initialPatientId={initialPatientId}
                              onSwitchMode={(kept) => switchMode('bhyt', kept)}/>;
}

function BookingFlow({initialPatientId, onSwitchMode}: {
    initialPatientId?: number;
    onSwitchMode: (kept: BookingModeHandoff) => void;
}) {
    const {
        bootstrap, patient, hospitalId, specialtyId, specialtyData,
        today, slotData, availabilityRevision, selectedSlot, reason, setReason, saving,
        error, appointment, hospital, lastDate, pendingSpecialty, specialtyName,
        bookingSpecialtyId, slotKey, validDate, specialtiesLoading, slotsLoading, date,
        submit, retryBootstrap, selectPatient, selectHospital, selectSpecialty,
        selectDate, selectSlot, reset,
    } = useBooking(initialPatientId);
    const slots = slotData.key === slotKey ? slotData.slots : [];
    const scheduleLockedMessage = !hospital
        ? 'Chọn cơ sở y tế và chuyên khoa trước'
        : !specialtyName ? 'Chọn chuyên khoa trước' : undefined;

    return <div className="min-h-screen bg-slate-50/60">
        <div className={`${publicContentWidth} py-6 sm:py-8`}>
            {!bootstrap.loaded &&
                <p className="rounded-xl bg-white p-6 text-sm text-slate-500" role="status">Đang tải thông tin đặt
                    khám...</p>}
            {bootstrap.error &&
                <div className="space-y-3 rounded-xl border border-rose-200 bg-white p-6">
                    <p role="alert" className="text-sm text-rose-700">{bootstrap.error}</p>
                    {bootstrap.auth ?
                    <Link className="inline-block font-bold text-primary" href="/patient/login">
                        Đăng nhập tài khoản
                        bệnh nhân</Link> :
                    <button className={bookingBackClass} onClick={retryBootstrap} type="button">Thử lại</button>}
                </div>}

            {bootstrap.loaded && !bootstrap.error && (appointment
                ? <BookingSuccessStep appointment={appointment} specialtyName={specialtyName ?? ''} onReset={reset}/>
                : <BookingOnePageForm<number, number | 'unknown'>
                    profiles={bootstrap.profiles.map((profile) => toPatientChoice(toBookingTarget(profile)))}
                    currentProfile={patient ? toPatientChoice(toBookingTarget(patient)) : undefined}
                    onProfile={selectPatient}
                    mode="bhyt"
                    onMode={(value) => { if (value !== 'bhyt') onSwitchMode({patientId: patient?.id, hospitalId, specialtyId}); }}
                    hospitals={bootstrap.hospitals}
                    hospitalId={hospitalId}
                    onHospital={selectHospital}
                    specialties={[
                        {id: 'unknown', name: 'Không rõ'},
                        ...(specialtyData.hospitalId === hospitalId ? specialtyData.specialties : []).map((item) => ({
                            id: item.specialtyId,
                            name: item.specialtyName,
                        })),
                    ]}
                    specialtyId={specialtyId}
                    onSpecialty={selectSpecialty}
                    specialtiesLoading={specialtiesLoading}
                    specialtyError={specialtyData.hospitalId === hospitalId ? specialtyData.error : undefined}
                    scheduleLockedMessage={scheduleLockedMessage}
                    calendar={hospital && specialtyName
                        ? <BookingCalendar key={`${hospital.id}/${specialtyId}/${availabilityRevision}`} hospitalId={hospital.id}
                            specialtyId={bookingSpecialtyId} date={date} minDate={today} maxDate={lastDate}
                            onDate={selectDate} dayLabels="today"/>
                        : <BookingCalendar disabled hospitalId={0} specialtyId={null} date="" minDate={today} maxDate={today}
                            onDate={() => undefined} dayLabels="today"/>}
                    date={date}
                    slots={slots.map(toBookingSlotOption)}
                    selectedSlotId={selectedSlot ? toBookingSlotOption(selectedSlot).id : null}
                    onSlot={(id) => { const slot = slots.find((item) => toBookingSlotOption(item).id === id); if (slot) selectSlot(slot); }}
                    slotsLoading={slotsLoading}
                    slotsError={date && !validDate ? 'Vui lòng chọn ngày trong khoảng được phép đặt.' : slotData.key === slotKey ? slotData.error : undefined}
                    reason={reason}
                    onReason={setReason}
                    error={error || undefined}
                    saving={saving}
                    canSubmit={Boolean(patient && hospital && specialtyName && selectedSlot && validDate && !slotsLoading && reason.trim())}
                    submitLabel={pendingSpecialty ? 'Gửi yêu cầu đặt khám' : 'Xác nhận đặt lịch'}
                    onSubmit={submit}
                />)}
        </div>
    </div>;
}

export {BookingPage as BookingScreen};
