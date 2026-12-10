import type { ReactNode } from 'react';
import { LOGO_WORDMARK } from '@/src/shared/styles/public-typography';

/**
 * Chữ MedConnect kèm dòng phụ bên dưới, dùng chung cho header công khai và header
 * nhân viên. Chữ "Connect" dùng token danger; thang chữ lấy từ shared/styles/public-typography.ts.
 */
export function BrandWordmark({ tagline }: { tagline: ReactNode }) {
  return <span className="hidden flex-col min-[400px]:flex"><span className={`${LOGO_WORDMARK} text-navy`}>Med<span className="text-danger">Connect</span></span><span className="mt-0.5 text-xs leading-4 font-semibold tracking-wide text-navy/70 uppercase">{tagline}</span></span>;
}
