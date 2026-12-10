import { SearchableDropdown } from '@/src/shared/components/SearchableDropdown';
import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { DropdownOption } from '@/src/shared/components/DropdownOptions';
import { addScheduleDays, getScheduleMonday, scheduleDateLabel } from '../schedule-utils';
import type { ScheduleSpecialty } from '../types';
import { DropdownMenu as ScheduleDropdown } from '@/src/shared/components/DropdownMenu';

function shiftMonth(month: string, offset: number) {
  const date = new Date(`${month}-01T12:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 7);
}

function weekRange(start: string) {
  const end = addScheduleDays(start, 6);
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  const startLabel = scheduleDateLabel(start).slice(0, sameYear ? 5 : undefined);
  const endLabel = scheduleDateLabel(end).slice(0, sameYear ? 5 : undefined);
  return `Tuần ${Math.ceil(Number(start.slice(8, 10)) / 7)} (${startLabel} – ${endLabel})`;
}

function WeekOptions({ initialWeek, onSelect }: { initialWeek: string; onSelect: (date: string) => void }) {
  const [month, setMonth] = useState(initialWeek.slice(0, 7));
  const firstDay = `${month}-01`;
  const monday = getScheduleMonday(firstDay);
  const firstWeek = monday < firstDay ? addScheduleDays(monday, 7) : monday;
  const weeks = Array.from({ length: 5 }, (_, index) => addScheduleDays(firstWeek, index * 7))
    .filter(date => date.startsWith(month));
  const monthButton = 'grid size-9 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-primary-pressed';

  return <>
    <div className="mb-1 flex items-center justify-between gap-2 border-b border-slate-100 p-1">
      <button aria-label="Tháng trước" className={monthButton} onClick={() => setMonth(value => shiftMonth(value, -1))} type="button"><ChevronLeft aria-hidden="true" className="size-4" /></button>
      <p aria-live="polite" className="text-sm font-semibold text-slate-800">Tháng {Number(month.slice(5))}/{month.slice(0, 4)}</p>
      <button aria-label="Tháng sau" className={monthButton} onClick={() => setMonth(value => shiftMonth(value, 1))} type="button"><ChevronRight aria-hidden="true" className="size-4" /></button>
    </div>
    {weeks.map(date => {
      const end = addScheduleDays(date, 6);
      const sameYear = date.slice(0, 4) === end.slice(0, 4);
      const range = `${scheduleDateLabel(date).slice(0, sameYear ? 5 : undefined)} – ${scheduleDateLabel(end).slice(0, sameYear ? 5 : undefined)}`;
      return <DropdownOption key={date}
        label={<span className="flex items-center gap-3 whitespace-nowrap"><span>Tuần {Math.ceil(Number(date.slice(8, 10)) / 7)}</span><span className="font-normal text-slate-600">{range}</span></span>}
        onClick={() => onSelect(date)} selected={date === initialWeek} />;
    })}
  </>;
}

interface ScheduleToolbarProps {
  weekStart: string;
  today: string;
  specialties: ScheduleSpecialty[];
  specialtyId: number | null;
  disabled: boolean;
  onWeek: (date: string) => void;
  onSpecialty: (id: number) => void;
}

export function ScheduleToolbar({ weekStart, today, specialties, specialtyId, disabled, onWeek, onSpecialty }: ScheduleToolbarProps) {
  const currentWeek = getScheduleMonday(today);
  const weekDisabled = disabled || specialtyId === null;
  const controlClass = 'inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-700 hover:enabled:border-slate-400 focus-visible:bg-white focus-visible:outline-2 focus-visible:outline-primary-pressed disabled:opacity-50';
  return (
    <div className="flex shrink-0 flex-wrap items-start justify-between gap-3">
      <div className="grid w-full min-w-0 grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center gap-2 sm:flex sm:w-auto sm:flex-wrap">
        <button aria-label="Tuần trước" className={`${controlClass} w-11 px-0`} disabled={weekDisabled} onClick={() => onWeek(addScheduleDays(weekStart, -7))} type="button"><ChevronLeft aria-hidden="true" className="size-4" /></button>
        <div className="w-full min-w-0 max-w-full flex-none sm:w-[225px]">
          <ScheduleDropdown triggerClassName="h-11 border-slate-300 bg-slate-50 shadow-none [&_[data-mc-dropdown-value]]:truncate [&_[data-mc-dropdown-value]]:text-xs sm:[&_[data-mc-dropdown-value]]:text-sm" centered disabled={weekDisabled} icon={<CalendarDays aria-hidden="true" className="size-4 shrink-0 text-primary" />} label="Chọn tuần" value={weekRange(weekStart)}>
            {close => <WeekOptions initialWeek={weekStart} onSelect={date => { close(); onWeek(date); }} />}
          </ScheduleDropdown>
        </div>
        <button aria-label="Tuần tiếp theo" className={`${controlClass} w-11 px-0`} disabled={weekDisabled} onClick={() => onWeek(addScheduleDays(weekStart, 7))} type="button"><ChevronRight aria-hidden="true" className="size-4" /></button>
        <button className={`${controlClass} col-span-3 justify-self-start`} disabled={weekDisabled || weekStart === currentWeek} onClick={() => onWeek(currentWeek)} type="button">Tuần này</button>
      </div>
      <SearchableDropdown hideLabel placement="overlay" className="w-full sm:w-64 [&>button]:shadow-none" label="Chuyên khoa"
        disabled={disabled || !specialties.length} options={specialties.map(item => ({ value: String(item.id), label: item.name }))}
        value={specialtyId === null ? '' : String(specialtyId)} onChange={value => onSpecialty(Number(value))}
        placeholder="Chọn chuyên khoa" searchPlaceholder="Tìm chuyên khoa" emptyMessage="Không tìm thấy chuyên khoa" />
    </div>
  );
}
