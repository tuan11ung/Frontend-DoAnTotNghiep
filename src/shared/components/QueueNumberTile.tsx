import type { HTMLAttributes } from 'react';

interface QueueNumberTileProps extends HTMLAttributes<HTMLDivElement> {
  /** Nội dung hiển thị: số thứ tự đã định dạng hoặc câu trạng thái ngắn. */
  text: string;
  /** true khi text là số thứ tự: in to; false khi là câu trạng thái: chữ nhỏ. */
  isNumber: boolean;
}

/** Ô số thứ tự của bệnh nhân (Lịch khám của tôi, Đặt lịch khám thành công). className chỉnh chiều rộng. */
export function QueueNumberTile({ text, isNumber, className = '', ...rest }: QueueNumberTileProps) {
  let textClass = 'mt-0.5 text-sm font-semibold leading-6 text-primary';
  if (isNumber) {
    textClass = 'mt-0.5 whitespace-nowrap text-3xl font-extrabold leading-tight text-primary tabular-nums';
  }
  return <div {...rest} className={`rounded-lg border border-tint-border bg-tint px-4 py-3 text-center ${className}`}>
    <p className="text-xs font-semibold uppercase tracking-wider text-primary">Số thứ tự</p>
    <p aria-live="polite" aria-atomic="true" className={textClass}>{text}</p>
  </div>;
}
