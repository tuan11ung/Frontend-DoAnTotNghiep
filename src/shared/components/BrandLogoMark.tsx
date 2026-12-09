import { Activity } from 'lucide-react';

/** Biểu tượng MedConnect: nền đỏ (token danger), icon nhịp tim màu trắng. */
export function BrandLogoMark({ className = 'size-10' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-xl bg-danger text-white ${className}`}>
      <Activity className="size-5" />
    </span>
  );
}
