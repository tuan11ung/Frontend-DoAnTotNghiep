import type { RefObject } from 'react';
import { ChevronDown, CircleUserRound } from 'lucide-react';

/**
 * Nút mở menu tài khoản dùng chung cho header công khai, header nhân viên và
 * header không gian lễ tân/quản trị. Kiểu dáng lấy theo header công khai.
 * Các cỡ chữ và icon dùng `!` và giá trị cố định để thắng quy tắc `.record-ui` của khu lễ tân
 * (khu này đặt lại --text-base thành 13px).
 */
export function AccountMenuTrigger({ name, ariaLabel, title, open, controlsId, buttonRef, onClick }: {
  /** Tên hiển thị cạnh icon; rỗng thì chỉ còn icon và mũi tên. */
  name: string;
  ariaLabel: string;
  title?: string;
  open: boolean;
  controlsId?: string;
  buttonRef?: RefObject<HTMLButtonElement | null>;
  onClick: () => void;
}) {
  return <button ref={buttonRef} type="button" aria-label={ariaLabel} title={title} aria-expanded={open} aria-controls={controlsId} onClick={onClick} className={`inline-flex h-11 items-center rounded-lg border px-1.5 text-[16px]! leading-[24px]! font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:gap-2 sm:px-3 ${open ? 'border-tint-border bg-tint text-navy' : 'border-transparent text-navy hover:bg-tint hover:text-navy'}`}>
    <CircleUserRound aria-hidden="true" className="size-5! text-navy" /><span data-account-name title={name || undefined} className="hidden max-w-52 truncate text-[16px]! leading-[24px]! sm:inline">{name}</span><ChevronDown aria-hidden="true" className={`hidden size-4! transition-transform sm:block ${open ? 'rotate-180' : ''}`} />
  </button>;
}
