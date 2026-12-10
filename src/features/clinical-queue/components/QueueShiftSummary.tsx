import { CalendarClock, CalendarDays, Check, DoorOpen } from 'lucide-react';
import type { ReactNode } from 'react';
import { StatusBadge } from '@/src/shared/components/StatusBadge';
import type { QueueShift, QueueWorkspaceCopy } from '../types';

interface QueueShiftSummaryProps {
  shift: QueueShift;
  shifts: QueueShift[];
  completed: number;
  total: number;
  busy: boolean;
  copy: Pick<QueueWorkspaceCopy, 'assignmentAriaLabel' | 'assignmentLabel' | 'completedSummary' | 'readyStatus' | 'busyStatus'>;
  onChange: (id: string) => void;
  action?: ReactNode;
  intake?: ReactNode;
  selectionLocked?: boolean;
  statusUnknown?: boolean;
  roomPaused?: boolean;
}

export function QueueShiftSummary({ shift, shifts, completed, total, busy, copy, onChange, action, intake, selectionLocked = busy, statusUnknown = false, roomPaused = false }: QueueShiftSummaryProps) {
  if (intake) {
    let showChip = false;
    if (roomPaused || statusUnknown || busy) {
      showChip = true;
    }
    let chipTone: 'neutral' | 'activeCare' = 'neutral';
    let chipText = 'Phòng tạm ngưng';
    if (!roomPaused && !statusUnknown && busy) {
      chipTone = 'activeCare';
      chipText = copy.busyStatus;
    } else if (!roomPaused && statusUnknown) {
      chipText = 'Chưa có dữ liệu phòng';
    }
    return (
      <section aria-label={copy.assignmentAriaLabel} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" id="ca-truc">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center lg:gap-6">
          <div className="flex min-w-0 items-center gap-4">
            <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-tint-border bg-tint text-primary"><DoorOpen className="size-5" /></span>
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg leading-snug font-bold text-ink wrap-anywhere">{shift.room}</h2>
                {showChip && <StatusBadge tone={chipTone}><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />{chipText}</StatusBadge>}
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-sm font-medium text-ink-muted">
                <span className="inline-flex items-center gap-1.5 tabular-nums"><CalendarClock aria-hidden="true" className="size-4 shrink-0 text-primary" />{shift.session} · {shift.hours}</span>
                {shift.location && <span className="[overflow-wrap:anywhere]">{shift.location}</span>}
              </div>
            </div>
          </div>
          <div className="min-w-0 shrink-0">{intake}</div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label={copy.assignmentAriaLabel} className={intake ? 'min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm' : 'overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm'} id="ca-truc">
      <div className={`flex flex-wrap items-center justify-between ${intake ? 'gap-x-4 gap-y-2 px-5 py-3.5 sm:px-6' : 'gap-5 p-5 sm:px-6'}`}>
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <span className={`flex shrink-0 items-center justify-center rounded-xl bg-tint text-primary ${intake ? 'size-10' : 'h-12 w-12 ring-1 ring-tint-border'}`}><DoorOpen aria-hidden="true" className="h-6 w-6" /></span>
          <div className="min-w-0">
            {intake ? <>
              <p className="text-xs font-bold text-slate-600">{copy.assignmentLabel}</p>
              <p className="text-xl leading-tight font-bold text-slate-900 wrap-anywhere">{shift.room}</p>
            </> : <>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400" htmlFor="assigned-room">{copy.assignmentLabel}</label>
              <select className="-ml-1 mt-1 w-full max-w-full cursor-pointer truncate rounded-lg bg-transparent py-1 pr-5 text-sm font-extrabold text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-primary-pressed disabled:cursor-not-allowed sm:w-auto sm:text-base"
                disabled={selectionLocked} id="assigned-room" name="assigned-room" onChange={(event) => onChange(event.target.value)} value={shift.id}>
                {shifts.map(item => <option key={item.id} value={item.id}>{item.room} · {item.session}</option>)}
              </select>
            </>}
            <p className={`mt-0.5 text-slate-600 [overflow-wrap:anywhere] ${intake ? 'text-[13px]' : 'text-xs'}`}>
              {!intake && shift.specialty ? <>{shift.specialty}<span className="mx-2 text-slate-400">·</span></> : null}
              {shift.location}
            </p>
          </div>
        </div>
        <div className={`flex flex-wrap items-center ${intake ? 'gap-2 sm:gap-3' : 'gap-4 sm:gap-6'}`}>
          {!intake && <div className="sm:border-l sm:border-slate-200 sm:pl-6">
            <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700"><CalendarDays aria-hidden="true" className="h-3.5 w-3.5 text-slate-400" />{shift.session}</p>
            <p className="mt-1.5 text-xs text-slate-500 tabular-nums">{shift.hours}</p>
          </div>}
          <StatusBadge tone={roomPaused || statusUnknown ? 'neutral' : busy ? 'activeCare' : 'success'}><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />{roomPaused ? 'Phòng tạm ngưng' : statusUnknown ? 'Chưa có dữ liệu phòng' : busy ? copy.busyStatus : copy.readyStatus}</StatusBadge>
          {action}
        </div>
      </div>
      {intake ? (
        <div className="grid min-w-0 items-center gap-x-6 gap-y-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 sm:px-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          {shifts.length > 1 ? (
            <div role="group" aria-label="Đổi ca khám" className="min-w-0 space-y-2">
              <p className="text-xs font-semibold text-slate-600">Đổi ca khám</p>
              <div className="flex flex-wrap gap-2">
                {shifts.map(item => {
                  const selected = item.id === shift.id;
                  return <button key={item.id} type="button" aria-pressed={selected} disabled={selectionLocked && !selected}
                    onClick={() => { if (!selected) onChange(item.id); }}
                    className={`inline-flex min-h-11 min-w-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-left text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed disabled:cursor-not-allowed disabled:opacity-55 ${selected ? 'border-tint-border bg-tint text-primary-pressed' : 'cursor-pointer border-slate-200 bg-white text-slate-700 enabled:hover:border-tint-border enabled:hover:bg-tint/60'}`}>
                    <span className="min-w-0">
                      <span className="block font-semibold">{item.session} · {item.room}</span>
                      <span className="block text-xs tabular-nums">{item.hours}</span>
                    </span>
                    {selected && <Check aria-hidden="true" className="size-4 shrink-0" />}
                  </button>;
                })}
              </div>
              {selectionLocked && <p className="text-xs text-slate-600">Hoàn tất thao tác với bệnh nhân hiện tại để đổi ca.</p>}
            </div>
          ) : (
            <div className="flex min-w-0 items-center gap-2 text-sm text-slate-700">
              <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-slate-500" />
              <div className="flex flex-wrap items-baseline gap-x-2"><p className="font-semibold text-slate-900">{shift.session}</p><p className="font-medium tabular-nums">{shift.hours}</p></div>
            </div>
          )}
          {intake}
        </div>
      ) : <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500 sm:px-6">{copy.completedSummary} <strong className="font-extrabold text-slate-900">{completed}/{total}</strong> bệnh nhân</p>}
    </section>
  );
}
