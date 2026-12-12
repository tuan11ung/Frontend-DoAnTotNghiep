'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { LoaderCircle } from 'lucide-react';
import { BookingApiError, bookingApi } from '../booking/api/booking-api';
import type {
  BookingHospitalOption,
  BookingSlot,
  BookedAppointment,
  BookingPatientProfile,
} from '../booking/models/types/appointment-booking.types';
import { bookingLastDate, bookingToday } from '../booking/utils/booking-dates';
import { usePatientNavigation } from '../auth/hooks/use-patient-navigation';
import { getPatientAuthHref } from '../auth/utils/booking-return';
import { CareCostBreakdown } from '@/src/shared/components/CareCostBreakdown';
import type { ChatSpecialty } from './chat-api';
import { BookingSlotGrid } from '../booking/components/BookingSlotGrid';
import type { BookingSlotOption } from '../booking/models/types/booking-view.types';

/*
 * Đặt lịch khám BHYT ngay trong khung chat, theo từng bước như một cuộc hội thoại:
 * chọn bệnh viện → chọn ngày → chọn khung giờ → bệnh nhân xác nhận → gọi API tạo lịch.
 * Các bước này không đi qua AI: dữ liệu lấy thẳng từ API đặt khám hiện có, nên không có
 * bệnh viện/khung giờ "bịa", và lịch chỉ được tạo khi bệnh nhân bấm "Xác nhận đặt lịch".
 */

type Step =
  | 'loading'
  | 'chooseHospital'
  | 'loadingSlots'
  | 'chooseDate'
  | 'chooseTime'
  | 'confirm'
  | 'saving'
  | 'done'
  | 'failed';

// Mã lỗi BE khi khung giờ vừa hết chỗ: quay lại chọn giờ khác (giống luồng /booking).
const SLOT_GONE_CODES = [
  'SLOT_FULL',
  'APPOINTMENT_SLOT_UNAVAILABLE',
  'APPOINTMENT_SLOT_NOT_FOUND',
  'APPOINTMENT_ROOM_UNAVAILABLE',
  'APPOINTMENT_DOCTOR_UNAVAILABLE',
];
const MAX_REASON_LENGTH = 500;
const INITIAL_WEEKS = 2;
const WEEKDAY_LABELS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

const choiceClass = 'w-full rounded-lg border border-tint-border bg-white px-3 py-2 text-left text-base font-medium text-ink hover:border-primary hover:bg-tint focus-visible:outline-2 focus-visible:outline-primary-pressed';
const primaryClass = 'rounded-lg bg-primary px-3 py-2 text-base font-semibold text-white hover:bg-primary-pressed disabled:opacity-50';
const dayTileClass = 'rounded-lg border border-tint-border bg-white px-1.5 py-1 text-center text-xs font-semibold text-navy hover:border-primary hover:bg-tint focus-visible:outline-2 focus-visible:outline-primary-pressed';
const linkButtonClass = 'text-sm font-semibold text-primary underline';

// "2026-12-08" → "T3, 08/12"
function formatDateLabel(isoDate: string): string {
  const date = new Date(isoDate + 'T00:00:00Z');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return WEEKDAY_LABELS[date.getUTCDay()] + ', ' + day + '/' + month;
}

// "07:00:00" → "07:00"
function formatTime(time: string): string {
  return time.slice(0, 5);
}

function formatSlotLabel(slot: BookingSlot): string {
  return formatTime(slot.window.startTime) + ' – ' + formatTime(slot.window.endTime);
}

function hasCapacity(slot: BookingSlot): boolean {
  if (slot.remainingCapacity === undefined || slot.remainingCapacity === null) {
    return true;
  }
  return slot.remainingCapacity > 0;
}

interface DaySummary {
  date: string;
  remaining: number;
}

interface WeekGroup {
  label: string;
  days: DaySummary[];
}

// Tổng số chỗ còn lại của từng ngày (theo thứ tự ngày tăng dần).
function summarizeDays(slots: BookingSlot[]): DaySummary[] {
  const days: DaySummary[] = [];
  for (const slot of slots) {
    const date = slot.window.appointmentDate;
    let remaining = 0;
    if (slot.remainingCapacity !== undefined && slot.remainingCapacity !== null) {
      remaining = slot.remainingCapacity;
    }
    const last = days[days.length - 1];
    if (last !== undefined && last.date === date) {
      last.remaining = last.remaining + remaining;
    } else {
      days.push({ date, remaining });
    }
  }
  return days;
}

// Số tuần tính từ tuần hiện tại (tuần bắt đầu từ thứ Hai): 0 = tuần này, 1 = tuần sau...
function weekIndex(today: string, date: string): number {
  const start = new Date(today + 'T00:00:00Z');
  const mondayOffset = (start.getUTCDay() + 6) % 7;
  const monday = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() - mondayOffset);
  const target = new Date(date + 'T00:00:00Z').getTime();
  return Math.floor((target - monday) / (7 * 24 * 3600 * 1000));
}

function weekLabel(index: number, firstDate: string): string {
  if (index === 0) {
    return 'Tuần này';
  }
  if (index === 1) {
    return 'Tuần sau';
  }
  return 'Tuần từ ' + formatDateLabel(firstDate);
}

function groupByWeek(days: DaySummary[]): WeekGroup[] {
  const today = bookingToday();
  const groups: WeekGroup[] = [];
  let currentIndex = -1;
  for (const day of days) {
    const index = weekIndex(today, day.date);
    if (index !== currentIndex) {
      groups.push({ label: weekLabel(index, day.date), days: [] });
      currentIndex = index;
    }
    groups[groups.length - 1].days.push(day);
  }
  return groups;
}

function capacityColor(remaining: number): string {
  if (remaining <= 3) {
    return 'font-medium text-amber-700';
  }
  return 'text-ink-muted';
}

function slotId(slot: BookingSlot): string {
  return slot.window.appointmentDate + '/' + slot.window.startTime + '/' + slot.window.endTime;
}

// Đổi khung giờ BHYT sang dạng lưới khung giờ dùng chung (BookingSlotGrid) hiểu được.
function toSlotOption(slot: BookingSlot): BookingSlotOption {
  let remaining: number | undefined = undefined;
  if (slot.remainingCapacity !== undefined && slot.remainingCapacity !== null) {
    remaining = slot.remainingCapacity;
  }
  return {
    id: slotId(slot),
    appointmentDate: slot.window.appointmentDate,
    session: slot.window.session,
    startTime: slot.window.startTime,
    endTime: slot.window.endTime,
    remainingCapacity: remaining,
    disabled: !hasCapacity(slot),
    detail: hasCapacity(slot) ? undefined : 'Hết chỗ',
  };
}

function slotsOfDate(slots: BookingSlot[], date: string): BookingSlot[] {
  return slots.filter((slot) => slot.window.appointmentDate === date);
}

function defaultProfileId(profiles: BookingPatientProfile[]): number | null {
  if (profiles.length === 0) {
    return null;
  }
  for (const profile of profiles) {
    if (profile.relationship === 'SELF') {
      return profile.id;
    }
  }
  return profiles[0].id;
}

function errorMessage(caught: unknown, fallback: string): string {
  if (caught instanceof Error && caught.message) {
    return caught.message;
  }
  return fallback;
}

function BotLine({ children }: { children: React.ReactNode }) {
  return <p className="text-base leading-6 font-medium text-ink">{children}</p>;
}

function Waiting({ text }: { text: string }) {
  return (
    <p role="status" className="flex items-center gap-2 text-sm text-ink-muted">
      <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
      {text}
    </p>
  );
}

export function ChatBookingFlow({ specialty, reasonSuggestion, bookingPageHref, onClose }: {
  specialty: ChatSpecialty;
  reasonSuggestion: string;
  bookingPageHref: string;
  onClose: () => void;
}) {
  const auth = usePatientNavigation();

  if (!auth.isReady) {
    return <Waiting text="Đang kiểm tra đăng nhập…" />;
  }

  if (!auth.isAuthenticated) {
    // Sau khi đăng nhập, bệnh nhân được đưa tới trang đặt khám đã chọn sẵn chuyên khoa.
    return (
      <div className="space-y-2 rounded-lg border border-tint-border bg-white p-3">
        <BotLine>Bạn cần đăng nhập tài khoản bệnh nhân để đặt lịch khám.</BotLine>
        <Link className={primaryClass + ' inline-block'} href={getPatientAuthHref('login', bookingPageHref)} onClick={onClose}>
          Đăng nhập để đặt lịch
        </Link>
      </div>
    );
  }

  return (
    <BookingConversation
      specialty={specialty}
      reasonSuggestion={reasonSuggestion}
      bookingPageHref={bookingPageHref}
      onClose={onClose}
    />
  );
}

function BookingConversation({ specialty, reasonSuggestion, bookingPageHref, onClose }: {
  specialty: ChatSpecialty;
  reasonSuggestion: string;
  bookingPageHref: string;
  onClose: () => void;
}) {
  const [step, setStep] = useState<Step>('loading');
  const [error, setError] = useState('');
  const [profiles, setProfiles] = useState<BookingPatientProfile[]>([]);
  const [hospitals, setHospitals] = useState<BookingHospitalOption[]>([]);
  const [hospital, setHospital] = useState<BookingHospitalOption | null>(null);
  const [slots, setSlots] = useState<BookingSlot[]>([]);
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState<BookingSlot | null>(null);
  const [patientId, setPatientId] = useState<number | null>(null);
  const [reason, setReason] = useState(reasonSuggestion.slice(0, MAX_REASON_LENGTH));
  const [appointment, setAppointment] = useState<BookedAppointment | null>(null);
  const [loadRevision, setLoadRevision] = useState(0);
  const [showAllWeeks, setShowAllWeeks] = useState(false);
  const [missingProfile, setMissingProfile] = useState(false);
  // Giống cờ "đã hủy" của một request trong Java: bỏ qua kết quả trả về sau khi component đã đóng.
  const aliveRef = useRef(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  // Mỗi khi sang bước mới, cuộn khung chat để bệnh nhân thấy câu hỏi tiếp theo.
  useEffect(() => {
    if (bottomRef.current !== null) {
      bottomRef.current.scrollIntoView({ block: 'nearest' });
    }
  }, [step]);

  // Bước đầu: tải hồ sơ bệnh nhân và các bệnh viện có khoa được gợi ý.
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      bookingApi.profiles(controller.signal),
      bookingApi.hospitalsBySpecialty(specialty.id, controller.signal),
    ]).then(([loadedProfiles, loadedHospitals]) => {
      if (controller.signal.aborted) {
        return;
      }
      if (loadedProfiles.length === 0) {
        setError('Bạn chưa có hồ sơ bệnh nhân. Vui lòng tạo hồ sơ trước khi đặt khám.');
        setMissingProfile(true);
        setStep('failed');
        return;
      }
      setProfiles(loadedProfiles);
      setPatientId(defaultProfileId(loadedProfiles));
      setHospitals(loadedHospitals);
      setStep('chooseHospital');
    }).catch((caught: unknown) => {
      if (controller.signal.aborted) {
        return;
      }
      setError(errorMessage(caught, 'Không thể tải danh sách bệnh viện.'));
      setStep('failed');
    });
    return () => controller.abort();
  }, [specialty.id, loadRevision]);

  async function loadSlots(chosenHospital: BookingHospitalOption) {
    setStep('loadingSlots');
    setError('');
    setDate('');
    setSlot(null);
    const today = bookingToday();
    const lastDate = bookingLastDate(today, chosenHospital.bookingWeeksAhead);
    try {
      const loaded = await bookingApi.slots(chosenHospital.hospitalId, specialty.id, today, lastDate);
      if (!aliveRef.current) {
        return;
      }
      setSlots(loaded);
      setStep('chooseDate');
    } catch (caught) {
      if (!aliveRef.current) {
        return;
      }
      setSlots([]);
      setError(errorMessage(caught, 'Không thể tải lịch khám của bệnh viện.'));
      setStep('chooseDate');
    }
  }

  function chooseHospital(chosen: BookingHospitalOption) {
    setHospital(chosen);
    void loadSlots(chosen);
  }

  function chooseDate(chosenDate: string) {
    setDate(chosenDate);
    setSlot(null);
    setStep('chooseTime');
  }

  function chooseSlotById(daySlots: BookingSlot[], id: string) {
    const chosen = daySlots.find((item) => slotId(item) === id);
    if (chosen !== undefined) {
      chooseSlot(chosen);
    }
  }

  function chooseSlot(chosenSlot: BookingSlot) {
    setSlot(chosenSlot);
    setError('');
    setStep('confirm');
  }

  async function confirmBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 'saving' || hospital === null || slot === null || patientId === null) {
      return;
    }
    const appointReason = reason.trim();
    if (appointReason.length === 0 || appointReason.length > MAX_REASON_LENGTH) {
      setError('Vui lòng nhập lý do khám, tối đa 500 ký tự.');
      return;
    }
    setStep('saving');
    setError('');
    try {
      const created = await bookingApi.create({
        hospitalId: hospital.hospitalId,
        patientId,
        specialtyId: specialty.id,
        window: slot.window,
        appointReason,
      });
      if (!aliveRef.current) {
        return;
      }
      setAppointment(created);
      setStep('done');
    } catch (caught) {
      if (!aliveRef.current) {
        return;
      }
      const message = errorMessage(caught, 'Không thể tạo lịch khám. Vui lòng thử lại.');
      const slotGone = caught instanceof BookingApiError && caught.code !== undefined
        && SLOT_GONE_CODES.includes(caught.code);
      if (slotGone) {
        // Khung giờ vừa hết chỗ: tải lại lịch để bệnh nhân chọn giờ khác.
        await loadSlots(hospital);
        setError(message + ' Vui lòng chọn khung giờ khác.');
        return;
      }
      setError(message);
      setStep('confirm');
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-tint-border bg-white p-3">
      {renderTrail()}
      {renderStep()}
      {error !== '' && step !== 'failed' && <p role="alert" className="text-xs leading-4 text-danger">{error}</p>}
      <div ref={bottomRef} />
    </div>
  );

  // Các lựa chọn đã chốt, kèm nút "Đổi" để quay lại bước đó.
  function renderTrail() {
    if (hospital === null || step === 'done') {
      return null;
    }
    return (
      <ul className="space-y-1 border-b border-tint-border pb-2 text-xs leading-4 text-ink-muted">
        <li>
          Bệnh viện: <span className="font-semibold text-ink">{hospital.name}</span>{' '}
          <button type="button" className={linkButtonClass} disabled={step === 'saving'}
            onClick={() => { setHospital(null); setError(''); setStep('chooseHospital'); }}>Đổi</button>
        </li>
        {date !== '' && (
          <li>
            Ngày: <span className="font-semibold text-ink">{formatDateLabel(date)}</span>{' '}
            <button type="button" className={linkButtonClass} disabled={step === 'saving'}
              onClick={() => { setDate(''); setSlot(null); setError(''); setStep('chooseDate'); }}>Đổi</button>
          </li>
        )}
        {slot !== null && (
          <li>
            Giờ: <span className="font-semibold text-ink">{formatSlotLabel(slot)}</span>{' '}
            <button type="button" className={linkButtonClass} disabled={step === 'saving'}
              onClick={() => { setSlot(null); setError(''); setStep('chooseTime'); }}>Đổi</button>
          </li>
        )}
      </ul>
    );
  }

  function renderStep() {
    if (step === 'loading') {
      return <Waiting text={'Đang tìm bệnh viện có khoa ' + specialty.name + '…'} />;
    }
    if (step === 'failed') {
      return renderFailed();
    }
    if (step === 'chooseHospital') {
      return renderHospitals();
    }
    if (step === 'loadingSlots') {
      return <Waiting text="Đang tải lịch khám còn trống…" />;
    }
    if (step === 'chooseDate') {
      return renderDates();
    }
    if (step === 'chooseTime') {
      return renderTimes();
    }
    if (step === 'confirm' || step === 'saving') {
      return renderConfirm();
    }
    return renderDone();
  }

  function renderFailed() {
    return (
      <div className="space-y-2">
        <p role="alert" className="text-base text-danger">{error}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" className={linkButtonClass}
            onClick={() => { setError(''); setMissingProfile(false); setStep('loading'); setLoadRevision(loadRevision + 1); }}>Thử lại</button>
          {missingProfile && (
            <Link className={linkButtonClass} href="/patient/profile" onClick={onClose}>Tạo hồ sơ bệnh nhân</Link>
          )}
        </div>
      </div>
    );
  }

  function renderHospitals() {
    if (hospitals.length === 0) {
      return (
        <div className="space-y-2">
          <BotLine>Hiện chưa có bệnh viện nào nhận đặt khám BHYT cho khoa {specialty.name}.</BotLine>
          <Link className={linkButtonClass} href={bookingPageHref} onClick={onClose}>Mở trang đặt khám</Link>
        </div>
      );
    }
    return (
      <div className="space-y-2">
        <BotLine>Các bệnh viện có khám BHYT khoa <b>{specialty.name}</b>. Bạn muốn khám ở đâu?</BotLine>
        {hospitals.map((item) => (
          <button key={item.hospitalId} type="button" className={choiceClass} onClick={() => chooseHospital(item)}>
            <span className="block text-base font-semibold text-ink">{item.name}</span>
            {item.address && <span className="block text-xs leading-4 text-ink-muted">{item.address}</span>}
          </button>
        ))}
      </div>
    );
  }

  function renderDates() {
    if (hospital === null) {
      return null;
    }
    const days = summarizeDays(slots);
    if (days.length === 0 && error !== '') {
      // Lỗi tải lịch đã hiện ở dòng báo lỗi; không khẳng định là "hết lịch".
      return null;
    }
    if (days.length === 0) {
      return (
        <BotLine>
          {hospital.name} chưa còn lịch trống cho khoa {specialty.name} trong {hospital.bookingWeeksAhead} tuần tới.
          Bạn có thể chọn bệnh viện khác.
        </BotLine>
      );
    }
    const earliest = slots.find(hasCapacity);
    const weeks = groupByWeek(days);
    let visibleWeeks = weeks;
    if (!showAllWeeks) {
      visibleWeeks = weeks.slice(0, INITIAL_WEEKS);
    }
    return (
      <div className="space-y-2">
        <BotLine>Bạn muốn khám ngày nào?</BotLine>
        {earliest !== undefined && (
          <button type="button" className={primaryClass} onClick={() => chooseDate(earliest.window.appointmentDate)}>
            Sớm nhất: {formatDateLabel(earliest.window.appointmentDate)}, {formatTime(earliest.window.startTime)}
          </button>
        )}
        {visibleWeeks.map((week) => (
          <div key={week.label}>
            <p className="mb-1 text-xs font-semibold text-ink-muted">{week.label}</p>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-1.5">
              {week.days.map((day) => (
                <button key={day.date} type="button" className={dayTileClass} onClick={() => chooseDate(day.date)}>
                  <span className="block font-bold">{formatDateLabel(day.date)}</span>
                  <span className={'block text-[11px] ' + capacityColor(day.remaining)}>{day.remaining} chỗ</span>
                </button>
              ))}
            </div>
          </div>
        ))}
        {!showAllWeeks && weeks.length > INITIAL_WEEKS && (
          <button type="button" className={linkButtonClass} onClick={() => setShowAllWeeks(true)}>
            Xem thêm {weeks.length - INITIAL_WEEKS} tuần
          </button>
        )}
      </div>
    );
  }

  function renderTimes() {
    const daySlots = slotsOfDate(slots, date);
    return (
      <div className="space-y-2">
        <BotLine>Chọn khung giờ dự kiến có mặt ngày {formatDateLabel(date)}:</BotLine>
        <BookingSlotGrid size="compact" capacityMode="online" slots={daySlots.map(toSlotOption)}
          selectedSlotId={null} onSlot={(id) => chooseSlotById(daySlots, id)} />
      </div>
    );
  }

  function renderConfirm() {
    if (hospital === null || slot === null) {
      return null;
    }
    const saving = step === 'saving';
    return (
      <form onSubmit={confirmBooking} className="space-y-2">
        <BotLine>Vui lòng kiểm tra và xác nhận đặt lịch khám BHYT khoa <b>{specialty.name}</b>.</BotLine>
        {profiles.length > 1 && (
          <label className="block text-sm font-semibold text-ink-muted">
            Người đi khám
            <select value={patientId === null ? '' : String(patientId)} disabled={saving}
              onChange={(event) => setPatientId(Number(event.target.value))}
              className="mt-1 block w-full rounded-lg border border-tint-border px-3 py-2 text-base font-medium text-ink">
              {profiles.map((profile) => (
                <option key={profile.id} value={profile.id}>{profile.fullName}</option>
              ))}
            </select>
          </label>
        )}
        <label className="block text-sm font-semibold text-ink-muted">
          Lý do khám
          <textarea value={reason} maxLength={MAX_REASON_LENGTH} rows={2} required disabled={saving}
            onChange={(event) => setReason(event.target.value)}
            className="mt-1 block w-full resize-none rounded-lg border border-tint-border px-3 py-2 text-base font-medium text-ink" />
        </label>
        <CareCostBreakdown cost={slot} estimated flat />
        <p className="text-xs leading-4 text-ink-muted">
          Khung giờ là thời gian dự kiến có mặt để check-in, không phải giờ khám chính xác.
        </p>
        <button type="submit" disabled={saving} className={primaryClass + ' flex items-center gap-2'}>
          {saving && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
          Xác nhận đặt lịch
        </button>
      </form>
    );
  }

  function renderDone() {
    if (appointment === null) {
      return null;
    }
    return (
      <div className="space-y-1 text-base font-medium text-ink">
        <p className="font-semibold text-brand-teal">Đặt lịch thành công!</p>
        <p>Mã lịch hẹn: <b>{appointment.appointmentCode}</b></p>
        <p>{appointment.hospitalName} · khoa {specialty.name}</p>
        <p>
          Ngày {formatDateLabel(appointment.appointmentDate)}, {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
        </p>
        {appointment.roomName && <p>Phòng: {appointment.roomName}</p>}
        <Link className={linkButtonClass} href="/patient/appointments" onClick={onClose}>Xem lịch hẹn của tôi</Link>
      </div>
    );
  }
}
