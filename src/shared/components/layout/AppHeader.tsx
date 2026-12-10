import type { CSSProperties, ReactNode } from 'react';
import { publicContentWidth } from './public-content-width';

/**
 * Khung header dùng chung cho các phân hệ. Mỗi phân hệ giữ cấu trúc riêng
 * (vị trí sticky, khoảng đệm, độ rộng nội dung) qua `variant`; phần nội dung
 * (logo, điều hướng, tài khoản) do từng header truyền vào `children`.
 */
export type AppHeaderVariant = 'public' | 'clinical' | 'workspace';

const variantClasses: Record<AppHeaderVariant, { header: string; row: string }> = {
  // Trang công khai và trang bệnh nhân: header dính đầu trang, nội dung căn theo publicContentWidth.
  public: {
    header: 'sticky z-50 border-b border-slate-100 bg-white/95 shadow-sm backdrop-blur-md',
    row: `${publicContentWidth} flex h-20 items-center justify-between gap-2 sm:gap-3`,
  },
  // Không gian bác sĩ, kỹ thuật viên: đệm ngang trên header, nội dung giới hạn 1500px.
  clinical: {
    header: 'sticky top-0 z-50 border-b border-slate-100 bg-white/95 px-4 shadow-sm backdrop-blur-md sm:px-6 lg:px-8 xl:px-10',
    row: 'mx-auto flex h-20 max-w-[1500px] items-center justify-between gap-2 sm:gap-3',
  },
  // Không gian lễ tân và quản trị: chừa chỗ cho nút mở sidebar, bám theo thanh thông báo demo.
  workspace: {
    header: 'sticky top-[var(--workspace-top-offset,0px)] z-20 shrink-0 border-b border-slate-200/90 bg-white/95 backdrop-blur',
    row: 'flex h-20 items-center gap-3 px-4 pl-18 sm:gap-4 sm:px-6 sm:pl-20 lg:px-8 xl:px-10',
  },
};

interface AppHeaderProps {
  variant: AppHeaderVariant;
  /** Giá trị data-purpose của thẻ header, dùng để định vị trong kiểm thử và phân tích. */
  purpose: string;
  style?: CSSProperties;
  children: ReactNode;
  /** Nội dung nằm dưới hàng chính, bên trong thẻ header (ví dụ menu di động). */
  below?: ReactNode;
}

export function AppHeader({ variant, purpose, style, children, below }: AppHeaderProps) {
  const classes = variantClasses[variant];
  return <header className={classes.header} style={style} data-purpose={purpose}>
    <div className={classes.row}>{children}</div>
    {below}
  </header>;
}
