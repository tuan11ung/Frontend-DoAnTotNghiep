import { useLayoutEffect, useRef, useState, type CSSProperties, type WheelEvent } from 'react';
import { AdminDetailRow } from '@/src/shared/components/admin-table/AdminDetailRow';
import { DoorOpen, Plus } from 'lucide-react';
import { ScrollableTable } from '@/src/shared/components/ScrollableTable';
import { StatusBadge } from '@/src/shared/components/StatusBadge';
import { buildAssignmentIndex, cellKey, displayedCell, resolveCell, scheduleDateLabel, scheduleLockLabel } from '../schedule-utils';
import type { DraftEdits, SelectedScheduleCell, WorkScheduleWeek } from '../types';
import { getScheduleStatus } from './schedule-status';
import { useScheduleTooltip } from './use-schedule-tooltip';

interface ScheduleGridProps {
  week: WorkScheduleWeek;
  edits: DraftEdits;
  selectedCell: SelectedScheduleCell | null;
  today: string;
  disabled: boolean;
  onSelectCell: (cell: SelectedScheduleCell) => void;
  /** Read once, on mount, to restore the horizontal position after a week change. */
  getScrollLeft?: () => number;
  onScrollLeftChange?: (scrollLeft: number) => void;
}

const shiftColumnWidth = 144;
// Day columns scroll sideways while the room column stays pinned to the left edge.
// Colour tokens, set once on the table (see `scheduleTokens`) so class strings reference names, not hex values.
const scheduleTokens = {
  '--sched-lock-stripe-a': '#f1f5f9',
  '--sched-lock-stripe-b': '#f8fafc',
  '--sched-lock-border': '#f1f5f9',
  '--sched-room-divider': 'rgba(15, 23, 42, 0.12)',
  '--sched-today': 'lab(39 -7.04 -47.9)',
} as CSSProperties;
const roomDividerClass = "after:pointer-events-none after:absolute after:inset-y-0 after:-right-2 after:w-2 after:bg-[linear-gradient(to_right,var(--sched-room-divider),transparent)] after:content-['']";
// Anchor the surface to the table cell so every shift stretches to the room row's height.
const cellContentClass = 'flex h-20 w-full min-w-0 items-center justify-center px-1.5 text-center text-slate-900 before:absolute before:inset-1 before:rounded-lg before:content-[\'\'] focus-visible:outline-none focus-visible:before:ring-2 focus-visible:before:ring-inset focus-visible:before:ring-primary-pressed';
// Locked cells are hatched: a pattern reads as "unavailable" without competing with status colours.
const lockedSurface = 'before:bg-[repeating-linear-gradient(135deg,var(--sched-lock-stripe-a)_0_4px,var(--sched-lock-stripe-b)_4px_10px)] before:border before:border-[color:var(--sched-lock-border)]';
// Editable empty cells are white with a dashed outline and an explicit "Phân công" action.
const editableEmptySurface = 'before:bg-white before:border before:border-dashed before:border-slate-400 enabled:hover:before:border-primary-pressed enabled:hover:before:bg-tint/60';
// Today's column is outlined on both sides; the header carries the strong accent.
const todayColumnClass = 'bg-tint-border';
// Cell faces in today's column move into the blue family so the band stays continuous.
const lockedTodaySurface = lockedSurface;
const editableTodaySurface = 'before:bg-tint before:border before:border-dashed before:border-primary enabled:hover:before:border-primary-pressed enabled:hover:before:bg-tint-border/70';

// Text explaining why a cell is locked, checked in order like if / else if in Java.
function cellLockText(date: string, today: string, reasonCode: string | null): string {
  if (date < today) return 'Ngày đã qua không thể chỉnh sửa.';
  if (reasonCode === 'SCHEDULE_ROOM_INACTIVE') return 'Phòng đã ngừng hoạt động.';
  const label = scheduleLockLabel(reasonCode);
  if (label) return label;
  return 'Ca không khả dụng.';
}

export function ScheduleGrid({ week, edits, selectedCell, today, disabled, onSelectCell, getScrollLeft, onScrollLeftChange }: ScheduleGridProps) {
  const rooms = week.rooms;
  const showRoomTypes = week.rooms.some(room => room.roomType !== 'EXAM');
  const shifts = week.shifts;
  const assignmentIndex = buildAssignmentIndex(week);
  const tooltip = useScheduleTooltip();
  // The grid scrolls sideways through its viewport; a separate bar under the day columns drives it,
  // so the horizontal scrollbar starts after the pinned room column.
  const viewport = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [spacerWidth, setSpacerWidth] = useState(0);
  const [overflows, setOverflows] = useState(false);
  // Runs once, before the measuring effect below, so the bar's spacer and position follow the restored viewport.
  // Later renders never touch the position again: that would pull the grid back to a stale value.
  useLayoutEffect(() => {
    const left = getScrollLeft?.() ?? 0;
    if (left && viewport.current) viewport.current.scrollLeft = left;
  }, []);

  useLayoutEffect(() => {
    const view = viewport.current;
    const track = bar.current;
    const table = view?.querySelector('table');
    if (!view || !track || !table) return;
    const measure = () => {
      const hasOverflow = view.scrollWidth > view.clientWidth + 1;
      setOverflows(hasOverflow);
      setSpacerWidth(view.scrollWidth - view.clientWidth + track.clientWidth);
      if (track.scrollLeft !== view.scrollLeft) track.scrollLeft = view.scrollLeft;
    };
    const observer = new ResizeObserver(measure);
    observer.observe(view);
    observer.observe(table);
    measure();
    return () => observer.disconnect();
  }, [week]);

  const syncFromView = () => {
    if (!viewport.current || !bar.current) return;
    if (bar.current.scrollLeft !== viewport.current.scrollLeft) bar.current.scrollLeft = viewport.current.scrollLeft;
    onScrollLeftChange?.(viewport.current.scrollLeft);
  };
  // Horizontal trackpad swipes and Shift + wheel scroll the hidden horizontal overflow directly.
  const scrollSideways = (event: WheelEvent<HTMLDivElement>) => {
    const view = viewport.current;
    const delta = event.deltaX !== 0 ? event.deltaX : event.shiftKey ? event.deltaY : 0;
    if (view && delta) view.scrollLeft += delta;
  };
  const syncFromBar = () => {
    if (viewport.current && bar.current && viewport.current.scrollLeft !== bar.current.scrollLeft) viewport.current.scrollLeft = bar.current.scrollLeft;
  };

  return (
    <div className="flex h-full min-h-0 flex-col [--schedule-room-width:9rem] sm:[--schedule-room-width:12rem]">
      <style>{`@keyframes today-badge-in { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }`}</style>
      <ScrollableTable ref={viewport} onScroll={syncFromView} onWheel={scrollSideways} data-schedule-grid data-row-hover="none" label="Bảng phân công lịch làm việc, cuộn để xem đầy đủ" maxHeight="none"
        stickyHeader={false} className="relative isolate h-full scroll-pt-24 scroll-pl-36 sm:scroll-pl-48 [&_thead_th[data-today]]:bg-[var(--sched-today)]! [&_thead_[data-mc-status-badge]]:text-primary!" style={{ ...scheduleTokens, overflowX: 'hidden' }}>
        <table data-mc-specialized className="w-full table-fixed border-separate border-spacing-0 text-left [--schedule-room-width:9rem] sm:[--schedule-room-width:12rem]"
          style={{ minWidth: `calc(var(--schedule-room-width) + ${week.days.length * shifts.length * shiftColumnWidth}px)` }}>
          <caption className="sr-only">Phân công theo phòng và ngày, gồm ca sáng và ca chiều.</caption>
          <colgroup><col style={{ width: 'var(--schedule-room-width)' }} /></colgroup>
          {week.days.map(day => (
            <colgroup key={day.date}>
              {shifts.map(shift => <col key={shift.session} style={{ width: shiftColumnWidth }} />)}
            </colgroup>
          ))}
          <thead className="sticky top-0 z-20">
            <tr>
              <th className={`sticky left-0 z-10 border-b border-r border-slate-200 bg-slate-50 px-5 py-3 mc-table-header font-bold uppercase tracking-wider text-slate-600 ${roomDividerClass}`} rowSpan={2} scope="col">
                <span className="flex items-center gap-2"><DoorOpen aria-hidden="true" className="size-4 shrink-0" />Phòng</span>
              </th>
              {week.days.map(day => {
                const isToday = day.date === today;
                const locked = day.date < today || day.locked;
                const dateLabel = scheduleDateLabel(day.date);
                const weekday = scheduleDateLabel(day.date, true).split(',')[0];
                const notWorking = day.lockReason === 'SCHEDULE_NON_WORKING_DAY';
                const reason = day.date < today ? 'Ngày đã qua không thể chỉnh sửa.'
                  : scheduleLockLabel(day.lockReason) || 'Ngày này không thể chỉnh sửa.';
                return (
                  <th data-today={isToday || undefined} aria-current={isToday ? 'date' : undefined} className={`relative border-r border-slate-200 border-b-slate-100 px-2 py-2.5 text-center last:border-r-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-pressed ${isToday ? 'bg-[var(--sched-today)]' : 'bg-slate-50'}`}
                    colSpan={shifts.length} id={`schedule-day-${day.date}`} key={day.date} scope="colgroup"
                    tabIndex={locked ? 0 : undefined} {...(locked ? tooltip.bindings([dateLabel, reason]) : {})}>
                    <div className={`mc-table-header font-bold uppercase tracking-wider ${isToday ? 'text-white' : 'text-slate-600'}`}>{weekday}</div>
                    <time className={`block text-base leading-6 font-bold tabular-nums ${isToday ? 'text-white' : 'text-slate-900'}`} dateTime={day.date}>
                      <span aria-hidden="true">{dateLabel.slice(0, 5)}</span><span className="sr-only">{dateLabel}</span>
                    </time>
                    {isToday && <StatusBadge tone="info" className="absolute top-1.5 right-1.5 motion-safe:animate-[today-badge-in_1s_ease-out_both]">Hôm nay</StatusBadge>}
                      {notWorking && <span className={`block text-[11px] font-medium ${isToday ? 'text-white' : 'text-slate-600'}`}>Không làm việc</span>}
                      {locked && <span className="sr-only">{reason}</span>}
                  </th>
                );
              })}
            </tr>
            <tr>{week.days.flatMap(day => shifts.map((shift, shiftIndex) => (
              <th data-today={day.date === today || undefined} className={`py-2.5 border-b border-slate-200 bg-slate-50 text-center mc-table-header font-bold uppercase tracking-wider text-slate-600 ${shiftIndex === shifts.length - 1 ? 'border-r last:border-r-0' : ''}`}
                id={`${day.date}-${shift.session}`} key={`${day.date}-${shift.session}`} scope="col">{shift.label}</th>
            )))}</tr>
          </thead>
          <tbody>{rooms.map(room => (
            <AdminDetailRow key={room.roomId} title={`Lịch phân công ${room.name}`} hoverHighlight={false} disabled={disabled} fields={[
              ['Phòng', room.name], ['Trạng thái phòng', room.active ? 'Đang hoạt động' : 'Ngừng hoạt động'],
              ...week.days.map(day => [scheduleDateLabel(day.date, true), shifts.map(shift => {
                const base = resolveCell(week, assignmentIndex, room, day, shift.session, today);
                const cell = displayedCell(base, edits);
                const status = getScheduleStatus(cell, Boolean(edits[cellKey(room.roomId, day.date, shift.session)]));
                const doctorLabel = cell.doctorName === null ? 'Chưa phân công' : cell.doctorName;
                return `${shift.label}: ${doctorLabel}${status ? ` (${status.label})` : ''}`;
              }).join('\n')] as const),
            ]}>
              <th className={`sticky left-0 z-10 h-20 border-b border-r border-slate-200 bg-white px-3 py-0 ${roomDividerClass}`} id={`schedule-room-${room.roomId}`} scope="row">
                <div className="flex h-full flex-col justify-center gap-0 overflow-hidden py-2">
                  <span className="block text-sm font-semibold text-slate-900 [overflow-wrap:anywhere]">{room.name}</span>
                  {room.roomType === 'EXAM' && <span className={`mt-1 inline-flex self-start rounded-md px-1.5 py-0.5 text-[11px] font-medium ${room.serviceType === 'BHYT' ? 'bg-emerald-50 text-emerald-700' : room.serviceType === 'SERVICE' ? 'bg-tint text-primary' : 'bg-slate-100 text-slate-600'}`}>
                    {room.serviceType === 'BHYT' ? 'BHYT' : room.serviceType === 'SERVICE' ? 'Dịch vụ' : 'Chưa có loại khám'}
                  </span>}
                  {showRoomTypes && <span className="mt-1 block text-xs font-medium text-slate-600">{room.roomType === 'EXAM' ? 'Lâm sàng' : 'Cận lâm sàng'}</span>}
                  {!room.active && <span className="mt-1 block text-xs font-semibold text-rose-700">Ngừng hoạt động</span>}
                </div>
              </th>
              {week.days.flatMap(day => shifts.map((shift, shiftIndex) => {
                const session = shift.session;
                const base = resolveCell(week, assignmentIndex, room, day, session, today);
                const cell = displayedCell(base, edits);
                const dirty = Boolean(edits[cellKey(room.roomId, day.date, session)]);
                const locked = cell.locked;
                const reasonCode = cell.lockReason;
                const lockReason = cellLockText(day.date, today, reasonCode);
                const selected = selectedCell?.roomId === room.roomId && selectedCell.date === day.date && selectedCell.session === session;
                const context = `${room.name}, ${scheduleDateLabel(day.date)}, ca ${shift.label.toLowerCase()}`;
                const lifecycle = getScheduleStatus(cell, dirty);
                const doctorName = cell.doctorName;
                const name = doctorName ?? (locked ? 'Chưa phân công' : 'Phân công bác sĩ');
                const availability = locked ? 'Không thể chỉnh sửa' : disabled ? 'Tạm thời không thể chỉnh sửa' : 'Có thể chỉnh sửa';
                const detail = [name, ...(lifecycle ? [lifecycle.label] : []), availability, ...(locked ? [lockReason] : [])];
                const accessibleLabel = [name, context, ...detail.slice(1)].join('. ');
                const content = <>
                  {lifecycle?.Icon && <lifecycle.Icon aria-hidden="true" className={`pointer-events-none absolute top-2 left-2 size-3.5 ${lifecycle.iconColor}`} />}
                  {doctorName ? (
                    <span aria-hidden="true" className="relative line-clamp-2 w-full min-w-0 text-[13px] leading-4 font-semibold [overflow-wrap:anywhere]">{doctorName}</span>
                  ) : locked ? null : (
                    <Plus aria-hidden="true" className="relative size-5 shrink-0 text-primary-pressed" />
                  )}
                </>;
                return (
                  <td className={`relative ${day.date === today ? todayColumnClass : ''} border-r border-b border-slate-100 p-1 align-middle last:border-r-0 ${shiftIndex === shifts.length - 1 ? 'border-r-slate-200' : ''}`}
                    headers={`schedule-room-${room.roomId} schedule-day-${day.date} ${day.date}-${session}`} key={`${day.date}-${session}`}
                    {...tooltip.bindings(detail)}>
                    {locked ? (
                      <div aria-label={accessibleLabel}
                        className={`${cellContentClass} pt-4 ${day.date === today ? lockedTodaySurface : lockedSurface} cursor-not-allowed`} role="group" tabIndex={0}>{content}</div>
                    ) : (
                      <button aria-controls={selected ? 'doctor-assignment-popover' : undefined} aria-expanded={selected} aria-haspopup="dialog"
                        aria-label={accessibleLabel}
                        className={`${cellContentClass} ${lifecycle ? 'pt-4' : ''} before:transition-colors enabled:cursor-pointer disabled:cursor-not-allowed ${lifecycle?.surface ?? (day.date === today ? editableTodaySurface : editableEmptySurface)} ${lifecycle?.edge ?? ''} ${selected ? 'before:ring-2 before:ring-inset before:ring-primary' : ''}`}
                        disabled={disabled} onClick={event => onSelectCell({ roomId: room.roomId, date: day.date, session, trigger: event.currentTarget })}
                        type="button">{content}</button>
                    )}
                  </td>
                );
              }))}
            </AdminDetailRow>
          ))}</tbody>
        </table>
      </ScrollableTable>
      <div ref={bar} onScroll={syncFromBar} aria-hidden="true" hidden={!overflows}
        className="ml-[var(--schedule-room-width)] shrink-0 overflow-x-auto overflow-y-hidden">
        <div style={{ width: Math.max(spacerWidth, 0), height: 1 }} />
      </div>
      {!selectedCell && tooltip.render()}
    </div>
  );
}
