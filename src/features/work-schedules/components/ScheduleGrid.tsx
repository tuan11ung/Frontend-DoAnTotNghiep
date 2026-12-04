import { AdminDetailRow } from '@/src/shared/components/admin-table/AdminDetailRow';
import { DoorOpen, Plus } from 'lucide-react';
import { ScrollableTable } from '@/src/shared/components/ScrollableTable';
import { StatusBadge } from '@/src/shared/components/StatusBadge';
import { cellKey, displayedCell, scheduleDateLabel, scheduleLockLabel } from '../schedule-utils';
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
  onClearSelection: () => void;
}

// The admin schedule API and its session enum expose these two clinical shifts.
const sessions = ['MORNING', 'AFTERNOON'] as const;
const shiftColumnWidth = 144;
// Cast the separator into the scrollable dates while keeping the room column pinned.
const roomDividerClass = "after:pointer-events-none after:absolute after:inset-y-0 after:-right-2 after:w-2 after:bg-[linear-gradient(to_right,rgba(15,23,42,0.12),transparent)] after:content-['']";
// Anchor the surface to the table cell so every shift stretches to the room row's height.
const cellContentClass = 'flex min-h-14 w-full min-w-0 items-center justify-center px-1.5 text-center text-slate-900 before:absolute before:inset-1 before:rounded-lg before:content-[\'\'] focus-visible:outline-none focus-visible:before:ring-2 focus-visible:before:ring-inset focus-visible:before:ring-blue-600';
// Locked cells are hatched: a pattern reads as "unavailable" without competing with status colours.
const lockedSurface = 'before:bg-[repeating-linear-gradient(135deg,#e2e8f0_0_6px,#f8fafc_6px_12px)] before:border before:border-slate-300';
// Editable empty cells are white with a dashed outline and an explicit "Phân công" action.
const editableEmptySurface = 'before:bg-white before:border before:border-dashed before:border-slate-400 enabled:hover:before:border-blue-500 enabled:hover:before:bg-blue-50/60';
// Today's column is outlined on both sides; the header carries the strong accent.
const todayColumnClass = 'bg-blue-100';
// Cell faces in today's column move into the blue family so the band stays continuous.
const lockedTodaySurface = 'before:bg-[repeating-linear-gradient(135deg,#bfdbfe_0_6px,#eff6ff_6px_12px)] before:border before:border-blue-300';
const editableTodaySurface = 'before:bg-blue-50 before:border before:border-dashed before:border-blue-500 enabled:hover:before:border-blue-700 enabled:hover:before:bg-blue-100/70';

export function ScheduleGrid({ week, edits, selectedCell, today, disabled, onSelectCell }: ScheduleGridProps) {
  const rooms = week.rooms;
  const showRoomTypes = week.rooms.some(room => room.roomType !== 'EXAM');
  const indexedDays = week.days.map(day => ({ ...day, byCell: new Map(day.cells.map(cell => [`${cell.roomId}:${cell.session}`, cell])) }));
  const tooltip = useScheduleTooltip();

  return (
    <>
      <ScrollableTable data-schedule-grid data-row-hover="none" label="Bảng phân công lịch làm việc, cuộn để xem đầy đủ" maxHeight="clamp(16rem, 54dvh, 38rem)"
        stickyHeader={false} className="relative isolate h-full scroll-pt-24 scroll-pl-36 sm:scroll-pl-48">
        <table data-mc-specialized className="w-full table-fixed border-separate border-spacing-0 text-left [--schedule-room-width:9rem] sm:[--schedule-room-width:12rem]"
          style={{ minWidth: `calc(var(--schedule-room-width) + ${week.days.length * sessions.length * shiftColumnWidth}px)` }}>
          <caption className="sr-only">Phân công theo phòng và ngày, gồm ca sáng và ca chiều.</caption>
          <colgroup><col style={{ width: 'var(--schedule-room-width)' }} /></colgroup>
          {week.days.map(day => (
            <colgroup key={day.date}>
              {sessions.map(session => <col key={session} style={{ width: shiftColumnWidth }} />)}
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
                  <th data-today={isToday || undefined} aria-current={isToday ? 'date' : undefined} className={`relative border-r border-slate-200 border-b-slate-100 px-2 py-2.5 text-center last:border-r-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600 ${isToday ? 'bg-blue-700' : 'bg-slate-50'}`}
                    colSpan={sessions.length} id={`schedule-day-${day.date}`} key={day.date} scope="colgroup"
                    tabIndex={locked ? 0 : undefined} {...(locked ? tooltip.bindings([dateLabel, reason]) : {})}>
                    <div className={`mc-table-header font-bold uppercase tracking-wider ${isToday ? 'text-blue-100' : 'text-slate-600'}`}>{weekday}</div>
                    <time className={`block text-base leading-6 font-bold tabular-nums ${isToday ? 'text-white' : 'text-slate-900'}`} dateTime={day.date}>
                      <span aria-hidden="true">{dateLabel.slice(0, 5)}</span><span className="sr-only">{dateLabel}</span>
                    </time>
                    {isToday && <StatusBadge tone="success" className="absolute top-1.5 right-1.5">Hôm nay</StatusBadge>}
                      {notWorking && <span className={`block text-[11px] font-medium ${isToday ? 'text-blue-100' : 'text-slate-600'}`}>Không làm việc</span>}
                      {locked && <span className="sr-only">{reason}</span>}
                  </th>
                );
              })}
            </tr>
            <tr>{week.days.flatMap(day => sessions.map(session => (
              <th data-today={day.date === today || undefined} className={`py-2.5 border-b border-slate-200 bg-slate-50 text-center mc-table-header font-bold uppercase tracking-wider text-slate-600 ${session === 'AFTERNOON' ? 'border-r last:border-r-0' : ''}`}
                id={`${day.date}-${session}`} key={`${day.date}-${session}`} scope="col">{session === 'MORNING' ? 'Sáng' : 'Chiều'}</th>
            )))}</tr>
          </thead>
          <tbody>{rooms.map(room => (
            <AdminDetailRow key={room.roomId} title={`Lịch phân công ${room.name}`} hoverHighlight={false} disabled={disabled} fields={[
              ['Phòng', room.name], ['Trạng thái phòng', room.active ? 'Đang hoạt động' : 'Ngừng hoạt động'],
              ...indexedDays.map(day => [scheduleDateLabel(day.date, true), sessions.map(session => {
                const base = day.byCell.get(`${room.roomId}:${session}`);
                const cell = base ? displayedCell(base, day.date, edits) : null;
                const status = getScheduleStatus(cell, Boolean(edits[cellKey(room.roomId, day.date, session)]));
                return `${session === 'MORNING' ? 'Sáng' : 'Chiều'}: ${cell?.doctorName ?? 'Chưa phân công'}${status ? ` (${status.label})` : ''}`;
              }).join('\n')] as const),
            ]}>
              <th className={`sticky left-0 z-10 border-b border-r border-slate-200 bg-white px-3 py-2 ${roomDividerClass}`} id={`schedule-room-${room.roomId}`} scope="row">
                <span className="block text-sm font-semibold text-slate-900 [overflow-wrap:anywhere]">{room.name}</span>
                {room.roomType === 'EXAM' && <span className={`mt-1 inline-flex rounded-md px-1.5 py-0.5 text-[11px] font-medium ${room.serviceType === 'BHYT' ? 'bg-emerald-50 text-emerald-700' : room.serviceType === 'SERVICE' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                  {room.serviceType === 'BHYT' ? 'BHYT' : room.serviceType === 'SERVICE' ? 'Dịch vụ' : 'Chưa có loại khám'}
                </span>}
                {showRoomTypes && <span className="mt-1 block text-xs font-medium text-slate-600">{room.roomType === 'EXAM' ? 'Lâm sàng' : 'Cận lâm sàng'}</span>}
                {!room.active && <span className="mt-1 block text-xs font-semibold text-rose-700">Ngừng hoạt động</span>}
              </th>
              {indexedDays.flatMap(day => sessions.map(session => {
                const base = day.byCell.get(`${room.roomId}:${session}`);
                const cell = base ? displayedCell(base, day.date, edits) : null;
                const dirty = Boolean(edits[cellKey(room.roomId, day.date, session)]);
                const locked = !cell || cell.locked || day.locked || day.date < today || !room.active;
                const reasonCode = cell?.lockReason ?? day.lockReason;
                const lockReason = day.date < today ? 'Ngày đã qua không thể chỉnh sửa.'
                  : !room.active ? 'Phòng đã ngừng hoạt động.'
                  : scheduleLockLabel(reasonCode) || 'Ca không khả dụng.';
                const selected = selectedCell?.roomId === room.roomId && selectedCell.date === day.date && selectedCell.session === session;
                const context = `${room.name}, ${scheduleDateLabel(day.date)}, ca ${session === 'MORNING' ? 'sáng' : 'chiều'}`;
                const lifecycle = getScheduleStatus(cell, dirty);
                const doctorName = cell?.doctorName;
                const name = doctorName ?? (locked ? 'Chưa phân công' : 'Phân công bác sĩ');
                const availability = locked ? 'Không thể chỉnh sửa' : disabled ? 'Tạm thời không thể chỉnh sửa' : 'Có thể chỉnh sửa';
                const detail = [name, ...(lifecycle ? [lifecycle.label] : []), availability, ...(locked ? [lockReason] : [])];
                const accessibleLabel = [name, context, ...detail.slice(1)].join('. ');
                const content = <>
                  {lifecycle && <lifecycle.Icon aria-hidden="true" className={`pointer-events-none absolute top-2 left-2 size-3.5 ${lifecycle.iconColor}`} />}
                                    {doctorName ? (
                    <span aria-hidden="true" className="relative line-clamp-2 w-full min-w-0 text-[13px] leading-4 font-semibold [overflow-wrap:anywhere]">{doctorName}</span>
                  ) : locked ? (
                    <span aria-hidden="true" className="relative text-sm text-slate-600">—</span>
                  ) : (
                    <Plus aria-hidden="true" className="relative size-5 shrink-0 text-blue-800" />
                  )}
                </>;
                return (
                  <td className={`relative ${day.date === today ? todayColumnClass : ''} border-r border-b border-slate-100 p-1 align-middle last:border-r-0 ${session === 'AFTERNOON' ? 'border-r-slate-200' : ''}`}
                    headers={`schedule-room-${room.roomId} schedule-day-${day.date} ${day.date}-${session}`} key={`${day.date}-${session}`}
                    {...tooltip.bindings(detail)}>
                    {locked ? (
                      <div aria-label={accessibleLabel}
                        className={`${cellContentClass} pt-4 ${day.date === today ? lockedTodaySurface : lockedSurface} cursor-not-allowed`} role="group" tabIndex={0}>{content}</div>
                    ) : (
                      <button aria-controls={selected ? 'doctor-assignment-popover' : undefined} aria-expanded={selected} aria-haspopup="dialog"
                        aria-label={accessibleLabel}
                        className={`${cellContentClass} ${lifecycle ? 'pt-4' : ''} before:transition-colors enabled:cursor-pointer disabled:cursor-not-allowed ${lifecycle?.surface ?? (day.date === today ? editableTodaySurface : editableEmptySurface)} ${lifecycle?.edge ?? ''} ${selected ? 'before:ring-2 before:ring-inset before:ring-blue-500' : ''}`}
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
      {!selectedCell && tooltip.render()}
    </>
  );
}
