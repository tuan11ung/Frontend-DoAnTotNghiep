import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';

export const resultPanel = 'rounded-xl border border-slate-200 bg-white';
export const resultsContentWidth = publicContentWidth;
export const resultTitle = 'text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl';
export const resultSectionTitle = 'text-lg font-bold text-slate-900';
export const resultButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50';
export const resultPrimary = `${resultButton} bg-blue-700 text-white hover:bg-blue-800`;
export const resultSecondary = `${resultButton} border border-slate-200 bg-white text-blue-700 hover:bg-blue-50`;
export const resultRefresh = 'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md px-2 text-sm font-medium text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-default disabled:opacity-60';
export const resultFilter = 'inline-flex min-h-10 cursor-pointer items-center rounded-lg px-2.5 text-sm text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 aria-pressed:bg-blue-100 aria-pressed:font-semibold aria-pressed:text-blue-800';
export const encounterStatuses = {
  COMPLETED: { label: 'Hoàn thành', tone: 'bg-emerald-50 text-emerald-800' },
  IN_PROGRESS: { label: 'Đang thực hiện', tone: 'bg-blue-50 text-blue-800' },
};
export const statusBadge = 'inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-semibold';
