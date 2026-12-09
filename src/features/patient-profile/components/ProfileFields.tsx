import { ToastMessage } from '@/src/shared/components/ToastMessage';
import type { ReactNode } from 'react';
import { FIELD_HINT, FIELD_INPUT_SIZE, FIELD_LABEL } from '@/src/shared/styles/public-typography';

export const inputClass = `w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 ${FIELD_INPUT_SIZE} font-medium text-ink outline-none placeholder:text-ink-muted transition focus:border-primary focus:ring-2 focus:ring-tint-border disabled:bg-slate-50 disabled:text-ink-muted`;
/** Cùng màu và chữ với BUTTON_PRIMARY / BUTTON_OUTLINE, giữ kích thước gọn hơn của trang hồ sơ. */
export const primaryClass = 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primary-pressed active:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-60';
export const secondaryClass = 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-navy bg-white px-4 py-2.5 text-sm font-bold text-navy transition hover:bg-tint active:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-60';
/** Nút viền cỡ nhỏ cho hành động phụ trong danh sách (Thêm dị ứng, Thêm bệnh). */
export const secondarySmallClass = 'inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-navy bg-white px-3 text-sm font-bold text-navy transition hover:bg-tint active:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-60';

export function Field({ label, id, children, hint }: { label: string; id: string; children: ReactNode; hint?: string }) {
  return <div className="space-y-1.5"><label htmlFor={id} className={`block ${FIELD_LABEL}`}>{label}</label>{children}{hint && <p className={FIELD_HINT}>{hint}</p>}</div>;
}
export function Feedback({ error, success }: { error?: string; success?: string }) {
  return <>{error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}{<ToastMessage message={success}/>}</>;
}
