import { UserRound } from 'lucide-react';

/** Nhãn tên người bệnh cạnh tiêu đề "Chi tiết lần khám", chỉ màn bác sĩ dùng. */
export function VisitProfileBadge({ name }: { name: string }) {
  return <p className="inline-flex min-w-0 items-center gap-1.5 rounded-lg border border-tint-border bg-tint px-3 py-1 text-sm font-semibold text-navy">
    <UserRound aria-hidden="true" className="size-4 shrink-0 text-primary" /><span className="sr-only">Hồ sơ: </span><span className="wrap-anywhere">{name}</span>
  </p>;
}
