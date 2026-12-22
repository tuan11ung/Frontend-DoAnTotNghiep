'use client';

import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { bookingApi } from '../api/booking-api';
import { RequiredMark } from '@/src/shared/components/RequiredMark';
import { controlFocus, controlHover } from '@/src/shared/components/control-states';
import { FIELD_LABEL } from '@/src/shared/styles/public-typography';

const weekdayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
const weekdayShortNames = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function calendarDate(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month - 1, day));
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

/** Ví dụ "Thứ 3, 15/12/2026" cho ngày dạng yyyy-MM-dd. */
function describeDate(key: string): string {
  const [year, month, day] = key.split('-').map(Number);
  const weekdayIndex = (calendarDate(year, month, day).getUTCDay() + 6) % 7;
  return weekdayNames[weekdayIndex] + ', ' + formatDisplayDate(key);
}

/** Lý do không thể đặt. Chỉ hiển thị khi có đủ dữ liệu. */
type UnavailableReason =
  | 'past'
  | 'out-of-range'
  | 'no-slot'      // trong phạm vi, dữ liệu đã load, không có slot
  | undefined;     // loading hoặc không xác định

interface CalendarDayState {
  date: string;
  isToday: boolean;
  isSelected: boolean;
  isBookable: boolean;
  isInMonth: boolean;
  isLoading: boolean;
  unavailableReason: UnavailableReason;
}

function getDayState({
  key, inMonth, minDate, maxDate, selectedDate, current,
}: {
  key: string;
  inMonth: boolean;
  minDate: string;
  maxDate: string;
  selectedDate: string;
  current: { dates: Set<string>; error?: string } | undefined;
}): CalendarDayState {
  const isToday = key === minDate;
  const isSelected = inMonth && key === selectedDate;
  const isPast = key < minDate;
  const isOutOfRange = !isPast && key > maxDate;
  const isLoading = !current && inMonth && !isPast && !isOutOfRange;
  const isBookable = inMonth && !isPast && !isOutOfRange && Boolean(current?.dates.has(key));

  let unavailableReason: UnavailableReason;
  if (isPast) unavailableReason = 'past';
  else if (isOutOfRange) unavailableReason = 'out-of-range';
  else if (inMonth && !isLoading && current && !isBookable) unavailableReason = 'no-slot';

  return {
    date: key,
    isToday,
    isSelected,
    isBookable,
    isInMonth: inMonth,
    isLoading,
    unavailableReason,
  };
}

const disabledAvailability: { key: string; dates: Set<string>; error?: string } = { key: 'disabled', dates: new Set<string>() };

/** Dữ liệu của lịch đang xem; undefined nghĩa là còn đang tải. */
function getCurrentAvailability(
  disabled: boolean,
  loaded: typeof disabledAvailability | undefined,
  requestKey: string,
): typeof disabledAvailability | undefined {
  if (disabled) {
    return disabledAvailability;
  }
  if (loaded && loaded.key === requestKey) {
    return loaded;
  }
  return undefined;
}

/** Ngày đặt được sớm nhất; null khi chưa có dữ liệu hoặc ngày đang chọn vẫn đặt được. */
function findNearestBookable(
  current: typeof disabledAvailability | undefined,
  date: string,
  minDate: string,
  maxDate: string,
): string | null {
  if (!current || current.error || !date) {
    return null;
  }
  if (current.dates.has(date)) {
    return null;
  }
  const sorted = Array.from(current.dates).filter((item) => item >= minDate && item <= maxDate).sort();
  if (sorted.length === 0) {
    return null;
  }
  return sorted[0];
}

/**
 * Chỉ ngày còn lịch mới có nền; ngày đã qua, hết lịch hay ngoài phạm vi chỉ là số mờ,
 * để mắt đi thẳng tới các ngày bấm được.
 */
function getDayClasses(state: CalendarDayState): string {
  const base = 'relative flex h-11 w-full items-center justify-center rounded-lg text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-pressed sm:h-10';

  if (!state.isInMonth) {
    return `${base} cursor-default text-transparent`;
  }
  if (state.isSelected) {
    return `${base} cursor-pointer bg-primary font-bold text-white`;
  }
  if (state.isBookable) {
    return `${base} cursor-pointer bg-tint font-bold text-ink hover:bg-tint-border`;
  }
  if (state.isLoading) {
    return `${base} cursor-default animate-pulse bg-slate-50 text-slate-300`;
  }
  return `${base} cursor-not-allowed font-medium text-slate-300`;
}

function getAccessibleLabel(key: string, state: CalendarDayState): string {
  const parts: string[] = [describeDate(key)];
  if (state.isToday) parts.push('Hôm nay');
  if (state.isSelected) parts.push('Đang chọn');
  if (state.isBookable && !state.isSelected) parts.push('Có thể đặt lịch');
  if (!state.isBookable && !state.isLoading) {
    if (state.unavailableReason === 'past') parts.push('Đã qua');
    if (state.unavailableReason === 'out-of-range') parts.push('Ngoài phạm vi đặt lịch');
    if (state.unavailableReason === 'no-slot') parts.push('Không có lịch khả dụng');
  }
  return parts.join(', ');
}

export function BookingCalendar({ hospitalId, specialtyId, date, minDate, maxDate, onDate, loadDates, autoSelectDate = true, disabled = false, required = false }: {
  hospitalId: number;
  specialtyId: number | null;
  date: string;
  minDate: string;
  maxDate: string;
  onDate: (date: string) => void;
  loadDates?: (fromDate: string, toDate: string, signal: AbortSignal) => Promise<string[]>;
  autoSelectDate?: boolean;
  /** Khóa lịch khi chưa đủ thông tin phía trước: không tải dữ liệu, không mở được lịch. */
  disabled?: boolean;
  /** Hiện dấu * đỏ cạnh tiêu đề lịch. */
  required?: boolean;
}) {
  const labelId = useId();
  const panelId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const firstMonth = minDate.slice(0, 7);
  const lastMonth = maxDate.slice(0, 7);
  const [visibleMonth, setVisibleMonth] = useState(() => (date || minDate).slice(0, 7));
  const [retry, setRetry] = useState(0);
  const [availability, setAvailability] = useState<{ key: string; dates: Set<string>; error?: string }>();
  // Giữ track xem đã tự động chọn ngày mặc định chưa (chỉ 1 lần khi khởi tạo)
  const autoSelectedRef = useRef(false);

  let monthKey = visibleMonth;
  if (visibleMonth < firstMonth) {
    monthKey = firstMonth;
  } else if (visibleMonth > lastMonth) {
    monthKey = lastMonth;
  }
  const [year, month] = monthKey.split('-').map(Number);
  const monthStart = calendarDate(year, month, 1);
  const monthEnd = dateKey(calendarDate(year, month + 1, 0));
  const fromDate = monthKey === firstMonth ? minDate : dateKey(monthStart);
  const toDate = monthKey === lastMonth ? maxDate : monthEnd;
  const requestKey = [hospitalId, specialtyId, fromDate, toDate, retry].join('/');
  const current = getCurrentAvailability(disabled, availability, requestKey);
  const leadingDays = (monthStart.getUTCDay() + 6) % 7;
  const cellCount = Math.ceil((leadingDays + Number(monthEnd.slice(-2))) / 7) * 7;

  useEffect(() => {
    if (disabled) return;
    const controller = new AbortController();
    const dates = loadDates
      ? loadDates(fromDate, toDate, controller.signal)
      : bookingApi.slots(hospitalId, specialtyId, fromDate, toDate, controller.signal).then(slots => slots.map(slot => slot.window.appointmentDate));
    dates.then((items) => {
      if (controller.signal.aborted) return;
      setAvailability({ key: requestKey, dates: new Set(items) });
    }).catch(() => {
      if (controller.signal.aborted) return;
      setAvailability({ key: requestKey, dates: new Set(), error: 'Không thể tải lịch đặt khám trong tháng.' });
    });
    return () => controller.abort();
  }, [hospitalId, specialtyId, fromDate, toDate, requestKey, loadDates, disabled]);

  // Tự động chọn ngày khả dụng gần nhất khi dữ liệu tải xong lần đầu
  useEffect(() => {
    if (!autoSelectDate) return;
    if (autoSelectedRef.current) return;    // đã chọn rồi, không ghi đè
    if (!current || current.error) return;  // chưa có dữ liệu hoặc lỗi
    if (date && current.dates.has(date)) {  // ngày hiện tại vẫn hợp lệ
      autoSelectedRef.current = true;
      return;
    }
    // Tìm ngày khả dụng gần nhất trong phạm vi đã tải
    const sortedDates = Array.from(current.dates).filter(d => d >= minDate && d <= maxDate).sort();
    if (sortedDates.length > 0) {
      autoSelectedRef.current = true;
      const nearest = sortedDates[0];
      onDate(nearest);
    }
  }, [current, date, minDate, maxDate, monthKey, onDate, autoSelectDate]);

  // Ngày gần nhất có thể đặt, dùng cho thông báo khi ngày đang chọn không còn lịch
  const nearestBookable = findNearestBookable(current, date, minDate, maxDate);

  // Hiển thị thông báo khi hôm nay không có lịch và người dùng chưa chọn ngày nào hợp lệ khác
  const showTodayUnavailableNotice = Boolean(
    !disabled && current && !current.error && !current.dates.has(minDate) && (!date || !current.dates.has(date))
  );

  function moveMonth(offset: number) {
    setVisibleMonth(dateKey(calendarDate(year, month + offset, 1)).slice(0, 7));
  }

  function closePanel() {
    setOpen(false);
  }

  function pickDate(key: string) {
    onDate(key);
    setOpen(false);
    trigger.current?.focus();
  }

  // Nội dung hiển thị trên nút: ngày đang chọn, hoặc gợi ý khi chưa chọn
  let triggerText = 'Chọn ngày khám';
  let triggerTextClass = 'font-medium text-ink-muted';
  if (date) {
    triggerText = describeDate(date);
    triggerTextClass = 'font-semibold text-ink';
  }

  let panel = null;
  if (open && !disabled) {
    const cells = Array.from({ length: cellCount }, (_, index) => {
      const day = calendarDate(year, month, index - leadingDays + 1);
      const key = dateKey(day);
      const inMonth = key.startsWith(monthKey);
      const state = getDayState({ key, inMonth, minDate, maxDate, selectedDate: date, current });

      if (!inMonth) {
        return <span key={key} aria-hidden="true" className="h-11 sm:h-10" />;
      }

      let todayDot = null;
      if (state.isToday && !state.isSelected) {
        todayDot = <span aria-hidden="true" className="absolute bottom-1 size-1 rounded-full bg-primary" />;
      }

      return (
        <button
          key={key}
          type="button"
          disabled={!state.isBookable}
          onClick={() => pickDate(key)}
          aria-current={state.isToday ? 'date' : undefined}
          aria-pressed={state.isSelected || undefined}
          aria-label={getAccessibleLabel(key, state)}
          className={getDayClasses(state)}
        >
          {day.getUTCDate()}
          {todayDot}
        </button>
      );
    });

    let status = null;
    if (!current) {
      status = <p role="status" className="pt-2 text-xs text-ink-muted">Đang tải lịch trong tháng...</p>;
    } else if (current.error) {
      status = (
        <div className="flex flex-wrap items-center gap-2 pt-2 text-sm">
          <p role="alert" className="text-rose-700">{current.error}</p>
          <button type="button" className="font-semibold text-primary underline" onClick={() => setRetry((value) => value + 1)}>
            Thử lại
          </button>
        </div>
      );
    }

    panel = (
      // tabIndex={-1}: bấm vào vùng trống của bảng vẫn giữ focus trong bảng, nên bảng không tự đóng.
      <div
        id={panelId}
        role="dialog"
        aria-label="Chọn ngày khám"
        tabIndex={-1}
        className="absolute inset-x-0 top-full z-20 mt-1 rounded-xl border border-slate-200 bg-white p-3 shadow-md outline-none sm:right-auto sm:w-80"
      >
        <div className="flex items-center justify-between pb-2">
          <button
            type="button"
            aria-label="Tháng trước"
            disabled={monthKey === firstMonth}
            onClick={() => moveMonth(-1)}
            className="grid size-9 place-items-center rounded-lg text-ink hover:bg-tint disabled:opacity-30"
          >
            <ChevronLeft size={18} />
          </button>
          <span aria-live="polite" className="text-sm font-bold text-ink">Tháng {month}, {year}</span>
          <button
            type="button"
            aria-label="Tháng sau"
            disabled={monthKey === lastMonth}
            onClick={() => moveMonth(1)}
            className="grid size-9 place-items-center rounded-lg text-ink hover:bg-tint disabled:opacity-30"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center" aria-busy={!current} aria-label="Lịch chọn ngày khám">
          {weekdayShortNames.map((name, index) => (
            <span key={name} title={weekdayNames[index]} className="py-1 text-xs font-semibold text-ink-muted">{name}</span>
          ))}
          {cells}
        </div>

        {status}
        <p className="pt-2 text-xs text-ink-muted">Ngày có nền màu là ngày còn lịch khám.</p>
      </div>
    );
  }

  return (
    <div
      className="space-y-2"
      onBlur={(event) => {
        // Focus rời khỏi cả nút lẫn bảng lịch thì đóng bảng
        if (!event.currentTarget.contains(event.relatedTarget)) closePanel();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open && !event.nativeEvent.isComposing) {
          event.preventDefault();
          event.stopPropagation();
          trigger.current?.focus();
          closePanel();
        }
      }}
    >
      <div className="relative">
        {/* Nhãn cùng kiểu với các ô chọn phía trên */}
        <span id={labelId} className={`mb-2 block ${FIELD_LABEL}`}>Chọn ngày khám{required && <RequiredMark />}</span>
        <button
          ref={trigger}
          type="button"
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          aria-labelledby={labelId}
          onClick={() => setOpen((value) => !value)}
          className={`flex h-15 w-full items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-4 text-left text-sm transition-colors ${controlHover} ${controlFocus}`}
        >
          <span className="flex min-w-0 items-center gap-3">
            <CalendarDays aria-hidden="true" className="size-5 shrink-0 text-primary" />
            <span className={`truncate ${triggerTextClass}`}>{triggerText}</span>
          </span>
          <ChevronDown aria-hidden="true" className={`size-4 shrink-0 transition-transform duration-200 ease-out motion-reduce:transition-none ${open ? 'rotate-180' : 'rotate-0'}`} />
        </button>
        {panel}
      </div>

      {/* Thông báo ngắn khi hôm nay không khả dụng: nằm ngay dưới nút chọn ngày */}
      {showTodayUnavailableNotice && (
        <p role="status" className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
          {nearestBookable
            ? <>Hôm nay không có lịch khả dụng. Ngày có thể đặt gần nhất là <strong>{formatDisplayDate(nearestBookable)}</strong>.</>
            : 'Hôm nay không có lịch khả dụng. Vui lòng chọn ngày khác.'}
        </p>
      )}
    </div>
  );
}
