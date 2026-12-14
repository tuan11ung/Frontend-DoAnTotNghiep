import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';

export const resultPanel = 'rounded-xl border border-slate-200 bg-white';
export const resultsContentWidth = publicContentWidth;
export const visitDetailWidth = 'mx-auto w-full max-w-4xl px-4 sm:px-6';
export const resultSectionTitle = 'text-xl leading-snug font-bold text-ink';
export const resultButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:opacity-50';
export const resultPrimary = `${resultButton} bg-navy text-white hover:bg-primary-pressed`;
export const resultSecondary = `${resultButton} border border-navy bg-white text-navy hover:bg-tint`;
export const resultRefresh = 'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-primary hover:bg-tint focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default disabled:opacity-60';
export const resultFilter = 'inline-flex min-h-10 cursor-pointer items-center rounded-lg px-3 text-sm font-medium text-ink-muted hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary aria-pressed:bg-tint aria-pressed:font-semibold aria-pressed:text-primary';
export const encounterStatuses = {
  COMPLETED: { label: 'Hoàn thành', tone: 'success' },
  IN_PROGRESS: { label: 'Đang thực hiện', tone: 'info' },
} as const;
