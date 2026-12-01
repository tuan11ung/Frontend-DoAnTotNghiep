import type { ReactNode } from 'react';

/** Presentation only. Feature components provide the status label and semantic colors. */
export function StatusBadge({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex min-h-[26px] items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold leading-4 ${className}`}>
      {children}
    </span>
  );
}
