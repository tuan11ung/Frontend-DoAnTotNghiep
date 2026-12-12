import { CircleAlert, CircleCheck, FilePenLine } from 'lucide-react';
import type { ScheduleCellView } from '../types';

// Each status pairs a colour with a shape so the state reads without relying on hue alone.
// surface: fills the cell face; edge: an inset bar on the cell's leading edge.
export const scheduleStatuses = {
  unsaved: { label: 'Chưa lưu', Icon: CircleAlert, surface: 'before:bg-amber-50 before:border before:border-amber-300', edge: 'shadow-[inset_4px_0_0_#b45309]', iconColor: 'text-amber-700' },
  draft: { label: 'Bản nháp', Icon: FilePenLine, surface: 'before:bg-emerald-50 before:border before:border-dashed before:border-emerald-600', edge: '', iconColor: 'text-emerald-700' },
  published: { label: 'Đã công bố', Icon: null as typeof CircleCheck | null, surface: 'before:bg-tint-border before:border before:border-solid before:border-primary', edge: '', iconColor: 'text-primary' },
};

export function getScheduleStatus(cell: ScheduleCellView | null, dirty: boolean) {
  if (dirty) return scheduleStatuses.unsaved;
  if (cell?.status === 'DRAFT') return scheduleStatuses.draft;
  if (cell?.status === 'ACTIVE') return scheduleStatuses.published;
  return null;
}
