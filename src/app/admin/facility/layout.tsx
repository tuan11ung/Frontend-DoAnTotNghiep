import type { ReactNode } from 'react';

// The workspace owns its persistent shell; this layout adds no loading UI.
export const instant = false;

export default function FacilityAdminLayout({ children }: { children: ReactNode }) {
  return children;
}
