'use client';

import type { ReactNode } from 'react';
import { BookingSectionHeading } from './BookingSectionHeading';
import { bookingBackClass } from './booking-styles';

// Shared step chrome for the embedded (reception) booking flow.
// The description row always renders so every step heading sits at the same height.
export function BookingStepHeader({ icon, title, description }: { icon: ReactNode; title: string; description?: ReactNode }) {
  return <header className="space-y-1">
    <BookingSectionHeading icon={icon}>{title}</BookingSectionHeading>
    <p className="min-h-5 text-sm text-slate-500">{description}</p>
  </header>;
}

// Fixed footer: "Quay lại" always on the left (empty placeholder when absent), primary action on the right.
export function BookingStepActions({ onBack, backDisabled, children }: { onBack?: () => void; backDisabled?: boolean; children?: ReactNode }) {
  return <div data-booking-continue className="mt-auto flex min-h-11 items-center justify-between gap-3 border-t border-slate-200 pt-5">
    {onBack ? <button type="button" className={bookingBackClass} disabled={backDisabled} onClick={onBack}>Quay lại</button> : <span aria-hidden="true" />}
    {children}
  </div>;
}
