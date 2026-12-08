'use client';

import { Sun, Sunset } from 'lucide-react';
import type { BookingSlotOption } from '../models/types/booking-view.types';

/*
 * Lưới khung giờ chia theo buổi sáng / buổi chiều, dùng chung cho:
 * - trang đặt khám của bệnh nhân và màn đăng ký khám của lễ tân (size = 'regular'),
 * - khung chat đặt lịch trong widget (size = 'compact': ô nhỏ, số cột tự co theo bề rộng widget).
 */

type SlotGridSize = 'regular' | 'compact';

interface BookingSlotGridProps {
  slots: BookingSlotOption[];
  selectedSlotId: string | null;
  onSlot: (id: string) => void;
  /** 'online': ghi "Còn N chỗ online" (bệnh nhân); 'offline': chỉ "Còn N chỗ" (lễ tân). */
  capacityMode?: 'online' | 'offline';
  size?: SlotGridSize;
  /** Hiện dòng phụ "Đang diễn ra", "Hết chỗ"… dưới giờ. */
  showDetails?: boolean;
  /** Hiện "(n/m khung còn chỗ)" cạnh tên buổi. */
  showOpenCount?: boolean;
  /** 'two': luôn 2 cột, dùng khi lưới nằm trong cột hẹp. */
  columns?: 'auto' | 'two';
}

const SESSIONS = ['MORNING', 'AFTERNOON'] as const;
// Chỉ còn đúng 1 chỗ thì tô màu cảnh báo "sắp hết" (mỗi khung thường chỉ có vài chỗ, ngưỡng cao hơn sẽ tô cam gần hết lưới).
const LOW_CAPACITY = 1;

const gridClass: Record<SlotGridSize, string> = {
  regular: 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4',
  // auto-fill: widget hẹp ra 3 cột, khi bấm "Mở rộng" tự lên 4 cột.
  compact: 'grid grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] gap-1.5',
};
const tileClass: Record<SlotGridSize, string> = {
  regular: 'rounded-xl border p-3 text-left text-sm',
  compact: 'rounded-lg border px-2 py-1.5 text-left text-[13px] leading-5',
};
const headingClass: Record<SlotGridSize, string> = {
  regular: 'mb-3 flex items-center gap-2 text-base font-bold text-slate-700',
  compact: 'mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600',
};

function sessionLabel(session: 'MORNING' | 'AFTERNOON'): string {
  if (session === 'MORNING') {
    return 'Buổi sáng';
  }
  return 'Buổi chiều';
}

function capacityText(slot: BookingSlotOption, capacityMode: 'online' | 'offline', size: SlotGridSize): string {
  let text = 'Còn ' + slot.remainingCapacity + ' chỗ';
  // Ô compact (widget) quá hẹp cho chữ "online"; trong chatbot bệnh nhân luôn đặt online.
  if (capacityMode === 'online' && size === 'regular') {
    text = text + ' online';
  }
  return text;
}

function isLowCapacity(slot: BookingSlotOption): boolean {
  if (slot.remainingCapacity === undefined) {
    return false;
  }
  return slot.remainingCapacity > 0 && slot.remainingCapacity <= LOW_CAPACITY;
}

function SlotTile({ slot, selected, size, capacityMode, showDetails, onSlot }: {
  slot: BookingSlotOption;
  selected: boolean;
  size: SlotGridSize;
  capacityMode: 'online' | 'offline';
  showDetails: boolean;
  onSlot: (id: string) => void;
}) {
  let stateClass = 'border-slate-200 enabled:hover:border-blue-400';
  if (selected) {
    stateClass = 'border-blue-600 bg-blue-50 text-blue-800 ring-1 ring-blue-600';
  }
  let capacityClass = 'text-slate-500';
  if (isLowCapacity(slot)) {
    capacityClass = 'font-medium text-amber-700';
  }
  const hasCapacity = slot.remainingCapacity !== undefined;
  const showSuspended = showDetails && slot.disabled === true && Boolean(slot.remainingCapacity);

  return (
    <button type="button" data-booking-slot aria-pressed={selected} disabled={slot.disabled} onClick={() => onSlot(slot.id)}
      className={tileClass[size] + ' disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ' + stateClass}>
      <span className="block font-bold tabular-nums">{slot.startTime.slice(0, 5)}–{slot.endTime.slice(0, 5)}</span>
      {hasCapacity && <span className={'block text-xs ' + capacityClass}>{capacityText(slot, capacityMode, size)}</span>}
      {showDetails && slot.current && <span className="block text-xs font-semibold text-blue-700">Đang diễn ra</span>}
      {showSuspended && <span className="block text-xs text-slate-600">Tạm ngừng tiếp nhận</span>}
      {showDetails && slot.detail && <span className="block text-xs text-slate-600">{slot.detail}</span>}
    </button>
  );
}

export function BookingSlotGrid({ slots, selectedSlotId, onSlot, capacityMode = 'online', size = 'regular', showDetails = true, showOpenCount = true, columns = 'auto' }: BookingSlotGridProps) {
  const iconClass = size === 'compact' ? 'size-3.5' : 'size-4';
  return (
    <>
      {SESSIONS.map((session) => {
        const items = slots.filter((slot) => slot.session === session);
        if (items.length === 0) {
          return null;
        }
        const openCount = items.filter((slot) => slot.disabled !== true).length;
        return (
          <div key={session}>
            <h3 className={headingClass[size]}>
              {session === 'MORNING'
                ? <Sun aria-hidden="true" className={iconClass + ' text-amber-500'} />
                : <Sunset aria-hidden="true" className={iconClass + ' text-orange-500'} />}
              {sessionLabel(session)}
              {showOpenCount && <span className="font-normal text-slate-400">({openCount}/{items.length} khung còn chỗ)</span>}
            </h3>
            <div className={columns === 'two' ? 'grid grid-cols-2 gap-3' : gridClass[size]}>
              {items.map((slot) => (
                <SlotTile key={slot.id} slot={slot} selected={slot.id === selectedSlotId} size={size}
                  capacityMode={capacityMode} showDetails={showDetails} onSlot={onSlot} />
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
}
