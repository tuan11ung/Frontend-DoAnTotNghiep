import { Activity } from 'lucide-react';

/** Biểu tượng MedConnect: đường nhịp tim màu primary trên nền trong suốt. */
export function BrandLogoMark({ className = 'size-10' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-xl text-primary ${className}`}>
      <Activity className="size-5" />
    </span>
  );
}
