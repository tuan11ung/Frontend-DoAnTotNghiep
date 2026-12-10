import type { ReactNode } from 'react';
import { PANEL_LEAD, PANEL_TITLE } from '@/src/shared/styles/public-typography';

type PanelHeaderProps = {
  /** id của thẻ h2, để section bọc ngoài trỏ tới bằng aria-labelledby. */
  id: string;
  title: string;
  /** Một câu mô tả ngắn dưới tiêu đề (không bắt buộc). */
  description?: ReactNode;
  /** Nút hành động chính, đặt bên phải tiêu đề (không bắt buộc). */
  action?: ReactNode;
  /** Icon trang trí bên trái tiêu đề (không bắt buộc). */
  icon?: ReactNode;
  /** true: icon đứng trần cạnh tiêu đề (không nền ô vuông), giữ nguyên màu icon do nơi gọi đặt. */
  bareIcon?: boolean;
};

/**
 * Đầu mỗi panel (cấp C2): tiêu đề h2 + một câu mô tả bên trái, hành động chính bên phải.
 * Giống một lớp tiện ích dựng phần header dùng chung cho mọi panel trong trang ứng dụng.
 */
export function PanelHeader({ id, title, description, action, icon, bareIcon = false }: PanelHeaderProps) {
  let descriptionElement: ReactNode = null;
  if (description) {
    descriptionElement = <p className={`mt-1 ${PANEL_LEAD}`}>{description}</p>;
  }

  let actionElement: ReactNode = null;
  if (action) {
    actionElement = <div className="shrink-0">{action}</div>;
  }

  let iconElement: ReactNode = null;
  if (icon) {
    const iconClass = bareIcon ? 'shrink-0' : 'shrink-0 rounded-xl bg-tint p-2.5 text-primary';
    iconElement = <span aria-hidden="true" className={iconClass}>{icon}</span>;
  }

  return (
    <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
      <div className="flex min-w-0 items-center gap-3">
        {iconElement}
        <div className="min-w-0">
          <h2 id={id} className={PANEL_TITLE}>{title}</h2>
          {descriptionElement}
        </div>
      </div>
      {actionElement}
    </div>
  );
}
