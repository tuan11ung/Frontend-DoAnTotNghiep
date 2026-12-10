import type { ReactNode } from 'react';
import { DATA_LABEL, DATA_ROW, DATA_VALUE, GROUP_TITLE } from '@/src/shared/styles/public-typography';

/** Một dòng dữ liệu chỉ đọc: [nhãn, giá trị] (giống một cặp key-value trong Map của Java). */
export type DataItem = [label: string, value: ReactNode];

const EMPTY_VALUE_TEXT = 'Chưa cập nhật';

/**
 * Nhóm trường dữ liệu chỉ đọc (cấp C3 + C4): tiêu đề nhóm h3 18px, bên dưới là các dòng nhãn trái, giá trị phải.
 * Các nhóm trong cùng panel đặt trong khối space-y-8 để tách nhau bằng khoảng trống, không dùng đường kẻ.
 */
export function DataGroup({ title, items, showTitle = true }: { title: string; items: DataItem[]; showTitle?: boolean }) {
  const rows = items.map(([label, value]) => {
    let displayValue: ReactNode = value;
    let valueClass = DATA_VALUE;
    if (!value) {
      displayValue = EMPTY_VALUE_TEXT;
      valueClass = DATA_LABEL;
    }
    return (
      <div key={label} className={DATA_ROW}>
        <dt className={DATA_LABEL}>{label}</dt>
        <dd className={`wrap-anywhere ${valueClass}`}>{displayValue}</dd>
      </div>
    );
  });

  return (
    <div>
      {showTitle && <h3 className={`mb-4 ${GROUP_TITLE}`}>{title}</h3>}
      <dl className="space-y-4">{rows}</dl>
    </div>
  );
}
