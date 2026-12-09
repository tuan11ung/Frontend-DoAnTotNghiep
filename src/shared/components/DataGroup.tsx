import type { ReactNode } from 'react';
import { DATA_LABEL, DATA_VALUE, GROUP_TITLE } from '@/src/shared/styles/public-typography';

/** Một dòng dữ liệu chỉ đọc: [nhãn, giá trị] (giống một cặp key-value trong Map của Java). */
export type DataItem = [label: string, value: ReactNode];

const EMPTY_VALUE_TEXT = 'Chưa cập nhật';

/**
 * Nhóm trường dữ liệu chỉ đọc (cấp C3 + C4): tiêu đề nhóm h3 18px, bên dưới là các cặp nhãn/giá trị, 2 cột từ sm.
 * Các nhóm trong cùng panel đặt trong khối space-y-8 để tách nhau bằng khoảng trống, không dùng đường kẻ.
 */
export function DataGroup({ title, items }: { title: string; items: DataItem[] }) {
  const rows = items.map(([label, value]) => {
    let displayValue: ReactNode = value;
    if (!value) {
      displayValue = EMPTY_VALUE_TEXT;
    }
    return (
      <div key={label} className="min-w-0">
        <dt className={`mb-1 ${DATA_LABEL}`}>{label}</dt>
        <dd className={`wrap-anywhere ${DATA_VALUE}`}>{displayValue}</dd>
      </div>
    );
  });

  return (
    <div>
      <h3 className={`mb-4 ${GROUP_TITLE}`}>{title}</h3>
      <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{rows}</dl>
    </div>
  );
}
