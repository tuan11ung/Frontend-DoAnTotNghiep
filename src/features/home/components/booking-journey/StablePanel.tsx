import type { ReactNode } from 'react';

interface StablePanelProps<T> {
  /** Toàn bộ các phương án có thể hiển thị (dùng để đo chiều cao lớn nhất). */
  items: readonly T[];
  /** Phương án đang hiển thị thật. */
  active: T;
  render: (item: T) => ReactNode;
  className?: string;
}

/**
 * Giữ chiều cao panel cố định khi nội dung đổi.
 * Mọi phương án được vẽ chồng lên nhau trong cùng một ô lưới (ẩn, không đọc được),
 * nên ô lưới luôn cao bằng phương án dài nhất; chỉ phương án `active` nhìn thấy được.
 */
export function StablePanel<T>({ items, active, render, className = '' }: StablePanelProps<T>) {
  return (
    <div className={`grid ${className}`}>
      {items.map((item, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="invisible pointer-events-none col-start-1 row-start-1 select-none"
        >
          {render(item)}
        </div>
      ))}
      <div className="col-start-1 row-start-1">{render(active)}</div>
    </div>
  );
}
